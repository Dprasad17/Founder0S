"""LangGraph StateGraph wiring the FounderOS Lite executive team.

Flow:
    START -> delegate (Supervisor: precompute shared metrics)
          -> [ceo, finance, marketing, legal]   (parallel fan-out)
          -> consensus (Supervisor: synthesize final decision)
          -> END
"""

from langgraph.graph import END, StateGraph

from backend.agents.ceo_agent import run_ceo_agent
from backend.agents.finance_agent import run_finance_agent
from backend.agents.legal_agent import run_legal_agent
from backend.agents.marketing_agent import run_marketing_agent
from backend.agents.supervisor_agent import run_supervisor_agent
from backend.graph.state import FounderOSState
from backend.tools.business_tools import run_all_metrics


def delegate_node(state: FounderOSState) -> dict:
    metrics = run_all_metrics(state["founder_input"])
    return {"metrics": metrics}


def ceo_node(state: FounderOSState) -> dict:
    result = run_ceo_agent(state["founder_input"], state["metrics"], state.get("history", ""))
    return {"ceo": result}


def finance_node(state: FounderOSState) -> dict:
    result = run_finance_agent(state["founder_input"], state["metrics"], state.get("history", ""))
    return {"finance": result}


def marketing_node(state: FounderOSState) -> dict:
    result = run_marketing_agent(state["founder_input"], state["metrics"], state.get("history", ""))
    return {"marketing": result}


def legal_node(state: FounderOSState) -> dict:
    result = run_legal_agent(state["founder_input"], state["metrics"], state.get("history", ""))
    return {"legal": result}


def consensus_node(state: FounderOSState) -> dict:
    result = run_supervisor_agent(
        state["founder_input"],
        state["metrics"],
        state["ceo"],
        state["finance"],
        state["marketing"],
        state["legal"],
    )
    return {"supervisor": result}


def build_graph():
    graph = StateGraph(FounderOSState)

    graph.add_node("delegate", delegate_node)
    graph.add_node("ceo_agent", ceo_node)
    graph.add_node("finance_agent", finance_node)
    graph.add_node("marketing_agent", marketing_node)
    graph.add_node("legal_agent", legal_node)
    graph.add_node("consensus", consensus_node)

    graph.set_entry_point("delegate")

    for specialist in ("ceo_agent", "finance_agent", "marketing_agent", "legal_agent"):
        graph.add_edge("delegate", specialist)
        graph.add_edge(specialist, "consensus")

    graph.add_edge("consensus", END)

    return graph.compile()


_compiled_graph = None


def get_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_graph()
    return _compiled_graph
