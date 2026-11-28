# VLT - Voice Language Translator
# Copyright (c) THOTA HEMANTH NAGA SAI KUMAR
from deep_translator import GoogleTranslator
from flask import Flask, jsonify, redirect, render_template, request

app = Flask(__name__)


@app.route("/")
def translate_page():          # the site opens directly on the translator
    return render_template("translate.html", page="translate")


@app.route("/translate")
def old_translate_link():
    return redirect("/", code=301)


@app.route("/about")
def about():
    return render_template("home.html", page="home")


@app.route("/voices")
def voices_page():
    return render_template("voices.html", page="voices")


@app.route("/settings")
def settings_page():
    return render_template("settings.html", page="settings")


@app.route("/healthz")
def healthz():
    return "ok"


@app.route("/api/translate", methods=["POST"])
def translate():
    data = request.get_json(force=True, silent=True) or {}
    text = (data.get("text") or "").strip()
    src, dst = data.get("source", "auto"), data.get("target", "en")
    if not text:
        return jsonify(ok=False, error="No speech detected. Please try again.")
    try:
        return jsonify(ok=True, text=GoogleTranslator(source=src, target=dst).translate(text))
    except Exception:
        return jsonify(ok=False, error="Translation failed. Check your internet and retry.")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
