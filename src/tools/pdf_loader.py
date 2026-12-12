"""
工具层 - 本地 PDF 解析（可选）
使用 pdfplumber 提取文本 + 元数据（作者、日期）
若未安装 pdfplumber 或文件不存在 → 优雅降级返回空
"""
from __future__ import annotations
from pathlib import Path
from src.memory.evidence_store import Evidence


def load_pdf(pdf_path: str, dimension: str = "P",
             source_type: str = "policy") -> list[Evidence]:
    p = Path(pdf_path)
    if not p.exists():
        print(f"[pdf_loader] 文件不存在: {pdf_path}")
        return []
    try:
        import pdfplumber
    except ImportError:
        print("[pdf_loader] 未安装 pdfplumber，跳过 PDF 解析")
        return []

    evidences = []
    try:
        with pdfplumber.open(p) as pdf:
            for i, page in enumerate(pdf.pages[:5]):   # 只取前 5 页
                text = (page.extract_text() or "")[:500]
                if not text.strip():
                    continue
                evidences.append(Evidence(
                    eid="", publisher=p.stem, pub_date="未知",
                    url=f"file://{p.resolve()}", title=f"{p.name} - 第{i+1}页",
                    summary=text, dimension=dimension,
                    source_type=source_type, confidence=0.9,
                ))
    except Exception as e:
        print(f"[pdf_loader] 解析失败: {e}")
    return evidences


if __name__ == "__main__":
    load_pdf("data/sources/demo.pdf")
