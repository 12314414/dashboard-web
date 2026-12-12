"""
记忆层 - 向量库（ChromaDB 本地持久化）
- Embedding：本地 BAAI/bge-small-zh（DeepSeek 无 embedding 接口，既往经验坑）
- 若 sentence-transformers 不可用 → 回退到纯关键词 BM25-like 匹配
"""
from __future__ import annotations
from pathlib import Path


class VectorStore:
    def __init__(self, persist_dir: str = "data/chroma"):
        self.persist_dir = Path(persist_dir)
        self.persist_dir.mkdir(parents=True, exist_ok=True)
        self._client = None
        self._collection = None
        self._use_local_embed = False
        self._init_chroma()

    def _init_chroma(self):
        try:
            import chromadb
            from chromadb.utils import embedding_functions
            self._client = chromadb.PersistentClient(path=str(self.persist_dir))
            # 中文本地 embedding；若模型未下载会自动下载
            try:
                ef = embedding_functions.SentenceTransformerEmbeddingFunction(
                    model_name="BAAI/bge-small-zh-v1.5")
                self._use_local_embed = True
            except Exception:
                ef = None   # 退化为 chroma 默认 embedding（英文）
            self._collection = self._client.get_or_create_collection(
                name="evidence", embedding_function=ef)
        except Exception as e:
            print(f"[VectorStore] Chroma 不可用，降级关键词检索: {e}")
            self._client = None
            self._collection = None
            self._kw_buf: list[dict] = []   # 降级存储

    def upsert_evidence(self, evidences):
        """evidences: list[Evidence]"""
        if not evidences:
            return
        if self._collection is not None:
            self._collection.upsert(
                ids=[ev.eid for ev in evidences],
                documents=[ev.summary for ev in evidences],
                metadatas=[{"publisher": ev.publisher, "url": ev.url,
                            "date": ev.pub_date} for ev in evidences],
            )
        else:
            self._kw_buf = [{"id": ev.eid, "text": ev.summary} for ev in evidences]

    def query(self, text: str, top_k: int = 3) -> list[str]:
        """返回命中的 eid 列表"""
        if self._collection is not None:
            res = self._collection.query(query_texts=[text], n_results=top_k)
            return res.get("ids", [[]])[0]
        # 降级：关键词包含匹配
        hits = [x["id"] for x in self._kw_buf
                if any(w in x["text"] for w in text.split())][:top_k]
        return hits


if __name__ == "__main__":
    vs = VectorStore()
    print("chroma ready:", vs._collection is not None)
