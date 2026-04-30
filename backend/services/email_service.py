import logging

import httpx

logger = logging.getLogger(__name__)

RESEND_EMAILS_URL = "https://api.resend.com/emails"
FROM_ADDRESS = "EvalSnap Alerts <alerts@evalsnap.io>"


def send_regression_alert(
    email: str,
    eval_name: str,
    old_rate: float,
    new_rate: float,
    resend_api_key: str,
) -> None:
    if not resend_api_key:
        logger.warning(
            "RESEND_API_KEY not set — skipping regression alert to %s "
            "(eval=%s, %.1f%% → %.1f%%)",
            email,
            eval_name,
            old_rate * 100,
            new_rate * 100,
        )
        return

    drop_pct = (old_rate - new_rate) * 100
    html_body = f"""
    <h2>EvalSnap Regression Alert</h2>
    <p>A regression was detected for eval <strong>{eval_name}</strong>.</p>
    <table>
      <tr><td><b>Previous pass rate</b></td><td>{old_rate * 100:.1f}%</td></tr>
      <tr><td><b>Current pass rate</b></td><td>{new_rate * 100:.1f}%</td></tr>
      <tr><td><b>Drop</b></td><td style="color:red">{drop_pct:.1f}%</td></tr>
    </table>
    <p>Log in to EvalSnap to review the failing test cases.</p>
    """

    payload = {
        "from": FROM_ADDRESS,
        "to": [email],
        "subject": f"[EvalSnap] Regression detected in '{eval_name}' ({drop_pct:.1f}% drop)",
        "html": html_body,
    }

    try:
        response = httpx.post(
            RESEND_EMAILS_URL,
            json=payload,
            headers={
                "Authorization": f"Bearer {resend_api_key}",
                "Content-Type": "application/json",
            },
            timeout=10.0,
        )
        response.raise_for_status()
        logger.info("Regression alert sent to %s for eval '%s'", email, eval_name)
    except httpx.HTTPStatusError as exc:
        logger.error(
            "Failed to send regression alert: HTTP %s — %s",
            exc.response.status_code,
            exc.response.text,
        )
    except httpx.RequestError as exc:
        logger.error("Network error sending regression alert: %s", exc)
