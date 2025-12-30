import subprocess
import json
import re
from datetime import datetime


def run_nmap_scan(target: str):
    """
    تشغيل Nmap لفحص المنافذ والخدمات على الهدف المحدد (يدعم Windows).
    """
    try:
        result = subprocess.run(
            [r"C:\Program Files (x86)\Nmap\nmap.exe", "-sV", "-oX", "-", target],
            capture_output=True,
            text=True,
            check=True
        )

        output = result.stdout
        ports = []
        for line in output.splitlines():
            match = re.search(r"(\d+)/tcp\s+open\s+([\w-]+)", line)
            if match:
                port, service = match.groups()
                ports.append({"port": int(port), "service": service})

        return {
            "target": target,
            "scanned_at": datetime.utcnow().isoformat(),
            "open_ports": ports,
            "total_open": len(ports),
        }

    except subprocess.CalledProcessError as e:
        return {"error": f"Scan failed: {e}"}
    except FileNotFoundError:
        return {"error": "Nmap executable not found. Check the path in vuln_scanner.py"}


def simulate_openvas_analysis(nmap_data):
    """
    محاكاة تحليل OpenVAS بناءً على نتائج Nmap.
    """
    findings = []
    for port_info in nmap_data.get("open_ports", []):
        service = port_info["service"]
        risk = "low"

        if service in ["ftp", "telnet"]:
            risk = "high"
        elif service in ["ssh", "smtp"]:
            risk = "medium"
        elif service in ["http", "https"]:
            risk = "low"

        findings.append({
            "port": port_info["port"],
            "service": service,
            "severity": risk,
            "description": f"Service {service} running on port {port_info['port']}",
            "remediation": f"Review configuration of {service}. Disable if unnecessary."
        })

    return findings


def run_full_security_scan(target: str):
    """
    دمج Nmap + OpenVAS (محاكاة)
    """
    nmap_results = run_nmap_scan(target)
    openvas_findings = simulate_openvas_analysis(nmap_results)

    return {
        "target": target,
        "summary": nmap_results,
        "findings": openvas_findings
    }
