"""
工具层 - 模拟 Web 检索
作业约束：不接真实搜索 API，使用内置证据池 + 关键词匹配
后续接入 SerpAPI / 博查 / Tavily 时，只需替换 fetch() 内部
"""
from __future__ import annotations
from src.memory.evidence_store import Evidence


# 作业内置"证据池"——后续投喂真实新闻时，往这里追加或改为读 data/sources/news/
MOCK_NEWS_POOL: list[dict] = [
    {"publisher": "工业和信息化部", "pub_date": "2024-01-10",
     "url": "https://www.miit.gov.cn/notice-2024-nev-tax",
     "title": "关于延续和优化新能源汽车车辆购置税减免政策的公告",
     "summary": "2024-2025 年新能源汽车免征购置税，2026-2027 年减半征收。",
     "dimension": "P", "source_type": "policy"},
    {"publisher": "国务院办公厅", "pub_date": "2023-06-20",
     "url": "https://www.gov.cn/zhengce/nev-charging-2030",
     "title": "关于进一步构建高质量充电基础设施体系的指导意见",
     "summary": "到 2030 年建成覆盖广泛、规模适度的充电基础设施体系。",
     "dimension": "P", "source_type": "policy"},
    {"publisher": "中国汽车工业协会", "pub_date": "2025-01-13",
     "url": "https://www.caam.org.cn/data-2024-annual",
     "title": "2024 年中国汽车工业年度报告",
     "summary": "2024 年新能源汽车销量 1286.6 万辆，渗透率 40.9%。",
     "dimension": "E", "source_type": "stat"},
    {"publisher": "乘联会", "pub_date": "2025-02-08",
     "url": "https://www.cpcaauto.com/retail-share-2024",
     "title": "2024 年乘用车市场份额分析",
     "summary": "比亚迪以 25.4% 的新能源份额位居第一，特斯拉中国份额 5.1%。",
     "dimension": "E", "source_type": "stat"},
    {"publisher": "SMM 上海有色网", "pub_date": "2024-12-30",
     "url": "https://www.smm.cn/lithium-price-2024",
     "title": "2024 年碳酸锂价格走势回顾",
     "summary": "电池级碳酸锂全年均价约 8.9 万元/吨，较 2023 年回落约 30%。",
     "dimension": "E", "source_type": "news"},
    {"publisher": "公安部交通管理局", "pub_date": "2025-01-15",
     "url": "https://www.mps.gov.cn/vehicles-2024",
     "title": "2024 年全国机动车保有量数据",
     "summary": "全国新能源汽车保有量达 3140 万辆，占汽车总量 9.7%。",
     "dimension": "S", "source_type": "stat"},
    {"publisher": "中国充电联盟", "pub_date": "2025-01-20",
     "url": "https://www.evcipa.org.cn/chargepile-2024",
     "title": "2024 年全国充电基础设施运行情况",
     "summary": "2024 年新增充电桩 188 万台，总量达 1280 万台。",
     "dimension": "S", "source_type": "stat"},
    {"publisher": "第一财经日报", "pub_date": "2024-11-05",
     "url": "https://www.yicai.com/news/solid-state-battery-2024",
     "title": "固态电池量产前夜：2025 年小批量装车",
     "summary": "多家车企宣布 2025 年小批量装车半固态电池，续航突破 1000km。",
     "dimension": "T", "source_type": "news"},
    {"publisher": "工信部装备一司", "pub_date": "2024-03-01",
     "url": "https://www.miit.gov.cn/l3-pilot-2024",
     "title": "关于开展 L3 级自动驾驶准入试点的通知",
     "summary": "在北京、上海、广州等 10 城启动 L3 级自动驾驶准入与上路试点。",
     "dimension": "T", "source_type": "policy"},
]


def search(query: str, top_k: int = 3) -> list[Evidence]:
    """关键词匹配内置证据池，返回 Evidence 对象"""
    keywords = [w for w in query.split() if len(w) >= 2]
    scored = []
    for item in MOCK_NEWS_POOL:
        text = item["title"] + item["summary"] + query
        hit = sum(1 for w in keywords if w in text)
        # 兜底：至少一条
        if hit > 0:
            scored.append((hit, item))
    scored.sort(key=lambda x: -x[0])

    out = []
    for _, it in scored[:top_k]:
        out.append(Evidence(
            eid="",
            publisher=it["publisher"],
            pub_date=it["pub_date"],
            url=it["url"],
            title=it["title"],
            summary=it["summary"],
            dimension=it.get("dimension", ""),
            source_type=it.get("source_type", "news"),
            confidence=0.9 if it.get("source_type") in ("policy", "stat") else 0.7,
        ))
    return out


if __name__ == "__main__":
    for ev in search("新能源汽车 购置税 2024"):
        print(ev)
