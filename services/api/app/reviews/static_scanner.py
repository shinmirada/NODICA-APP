"""Non-executing deterministic starter checks. This is not a vulnerability certification."""
import ast
import hashlib
import re

from app.schemas.agents import Finding, ReviewFile, Severity


_PATTERN_RULES = [
    (re.compile(r'\beval\s*\('), 'dynamic-eval', Severity.high, 'Dynamic eval call', 'Replace eval with a narrowly scoped parser or data validation.'),
    (re.compile(r'\bexec\s*\('), 'dynamic-exec', Severity.high, 'Dynamic exec call', 'Avoid executing arbitrary text as code.'),
    (re.compile(r'\bpickle\.loads?\s*\('), 'unsafe-pickle', Severity.high, 'Pickle deserialization can execute arbitrary code', 'Use JSON or another non-executable serialization format.'),
    (re.compile(r'\bsubprocess\.(?:run|Popen|call)\s*\([^\n]*shell\s*=\s*True'), 'shell-true', Severity.high, 'Shell execution enabled', 'Use an allowlisted command and an argument array with shell=False.'),
    (re.compile(r'\byaml\.load\s*\('), 'yaml-load-review', Severity.medium, 'Review unsafe YAML loader selection', 'Use yaml.safe_load when loading untrusted YAML.'),
    (re.compile(r'\b(?:password|api_key|secret_key)\s*=\s*[\x27\x22][^\x27\x22\r\n]{8,}[\x27\x22]', re.I), 'literal-secret', Severity.high, 'Potential hard-coded credential', 'Load credentials from a secret manager or environment variable.'),
    (re.compile(r'\binnerHTML\s*='), 'innerhtml-review', Severity.medium, 'Review untrusted HTML assignment', 'Prefer textContent or sanitize with a trusted allowlist.'),
]


def _mask_evidence(line: str) -> str:
    """Never echo potential credentials in scan reports."""
    line = line.strip().replace('\t', ' ')
    line = re.sub(r'(?i)(password|secret_key|api_key)\s*=\s*[\x27\x22][^\x27\x22]+[\x27\x22]', r'\1 = "[REDACTED]"', line)
    return line[:220]


def scan(files: list[ReviewFile], focus: str = 'full') -> list[Finding]:
    results = []
    for file in files:
        for line_number, source in enumerate(file.content.splitlines(), start=1):
            # String literals and comments can trigger a regex. Report suspected matches only.
            for pattern, rule, severity, description, mitigation in _PATTERN_RULES:
                if focus == 'quality' and rule not in {'innerhtml-review'}:
                    continue
                if pattern.search(source):
                    finding_id = hashlib.sha256(f'{file.path}:{line_number}:{rule}'.encode()).hexdigest()[:12]
                    results.append(Finding(
                        id=finding_id, file=file.path, line=line_number,
                        category='security' if rule != 'innerhtml-review' else 'quality',
                        rule=rule, severity=severity, evidence=_mask_evidence(source),
                        description=description, mitigation=mitigation,
                        confidence='pattern_match_unverified',
                    ))
                    break
        # Simple bounded quality hint for the existing synthetic TypeScript demo.
        # This is a heuristic warning, NOT a proof that division by zero is reachable.
        if focus != 'security' and file.path.endswith(('.ts', '.tsx', '.js', '.jsx')):
            lines = file.content.splitlines()
            for line_number, source in enumerate(lines, start=1):
                if re.search(r'\breturn\s+total\s*/\s*values\.length\b', source) and re.search(r'\bvalues\.reduce\s*\(', file.content):
                    results.append(Finding(
                        id=hashlib.sha256(f'{file.path}:{line_number}:empty-average'.encode()).hexdigest()[:12],
                        file=file.path, line=line_number, category='quality',
                        rule='possible-empty-average', severity=Severity.medium,
                        evidence=_mask_evidence(source),
                        description='Possible division by zero if values is an empty array.',
                        mitigation='Define the empty-array behavior and add a guard and a test case.',
                        confidence='pattern_match_unverified',
                    ))
                    break
        if file.path.endswith('.py'):
            # Syntax is parsed but never compiled or executed.
            try:
                ast.parse(file.content)
            except SyntaxError as err:
                if focus != 'security':
                    line = max(1, err.lineno or 1)
                    results.append(Finding(
                        id=hashlib.sha256(f'{file.path}:{line}:syntax'.encode()).hexdigest()[:12],
                        file=file.path, line=line, category='quality', rule='python-syntax',
                        severity=Severity.low, evidence='[Invalid Python syntax]',
                        description='Python source cannot be parsed.',
                        mitigation='Correct the syntax and rerun tests.',
                    ))
    return results[:60]
