
import torch
from transformers import BlipProcessor, BlipForConditionalGeneration

MODEL_NAME = "Salesforce/blip-image-captioning-base"

device = "cuda" if torch.cuda.is_available() else "cpu"

print("Loading BLIP model...")

processor = BlipProcessor.from_pretrained(MODEL_NAME)

model = BlipForConditionalGeneration.from_pretrained(
    MODEL_NAME
).to(device)

model.eval()

print("BLIP model loaded successfully!")


def generate_captions(image, style):

    inputs = processor(
        images=image,
        return_tensors="pt"
    ).to(device)

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens=40
        )

    description = processor.decode(
        output[0],
        skip_special_tokens=True
    )

    caption_styles = {
        "Savage": [
            "Not everyone can handle this level of confidence.",
            "The audacity is honestly impressive.",
            "Me acting like I have everything under control.",
            "Somebody please explain what is happening here.",
            "Zero regrets. Absolutely questionable decisions."
        ],

        "Relatable": [
            "Me trying to survive another Monday.",
            "This is literally me every single day.",
            "My brain at 2 AM for absolutely no reason.",
            "Just another normal day in my life.",
            "When life gives you problems instead of solutions."
        ],

        "Random": [
            "Nobody: Absolutely nobody: Me:",
            "I have no explanation for this.",
            "This was not in the original plan.",
            "The plot twist nobody asked for.",
            "Somewhere, somehow, this makes sense."
        ],

        "Sarcastic": [
            "Oh wow, what a completely unexpected situation.",
            "Because apparently my day wasn't interesting enough.",
            "Everything is fine. Clearly.",
            "Exactly what I needed today. Wonderful.",
            "Love that for me. Absolutely love it."
        ]
    }

    captions = caption_styles.get(
        style,
        caption_styles["Relatable"]
    )

    return description, captions
