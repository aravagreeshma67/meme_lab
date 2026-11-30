
from flask import Flask, render_template, request, jsonify
from PIL import Image
from meme_utils import generate_captions
import os

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():

    if "image" not in request.files:
        return jsonify({"error": "Please upload an image."}), 400

    file = request.files["image"]
    style = request.form.get("style", "Relatable")

    if not file.filename:
        return jsonify({"error": "No image selected."}), 400

    try:
        image = Image.open(file.stream).convert("RGB")
        description, captions = generate_captions(image, style)

        return jsonify({
            "description": description,
            "captions": captions
        })

    except Exception as error:
        print("Error:", error)
        return jsonify({
            "error": "Unable to process this image. Please try another."
        }), 500


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)
