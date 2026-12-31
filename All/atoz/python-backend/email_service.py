import os
import ssl
import smtplib

from email.message import EmailMessage


def send_email(recipient, subject, body):

    sender = os.environ["SMTP_EMAIL"]
    password = os.environ["SMTP_PASSWORD"]

    message = EmailMessage()

    message["From"] = sender
    message["To"] = recipient
    message["Subject"] = subject

    message.set_content(body)

    with smtplib.SMTP_SSL(
        "smtp.gmail.com",
        465,
        context=ssl.create_default_context(),
        timeout=15
    ) as server:

        server.login(sender, password)

        server.send_message(message)