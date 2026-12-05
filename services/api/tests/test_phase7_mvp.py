from app.reviews.static_scanner import scan
from app.schemas.agents import ReviewFile


def test_typescript_demo_average_produces_traceable_heuristic():
    content = '''export function average(values: number[]): number {
  const total = values.reduce((a, b) => a + b, 0)
  return total / values.length
}'''
    result = scan([ReviewFile(path='src/utils/metrics.ts', content=content)], 'full')
    flagged = [x for x in result if x.rule == 'possible-empty-average']
    assert len(flagged) == 1
    assert flagged[0].line == 3
    assert flagged[0].status == 'human_review_required'


def test_typescript_quality_rule_not_reported_in_security_only_focus():
    content = 'const total = values.reduce((a, b) => a + b, 0);\nreturn total / values.length;'
    assert not any(x.rule == 'possible-empty-average' for x in scan([ReviewFile(path='src/x.ts', content=content)], 'security'))
