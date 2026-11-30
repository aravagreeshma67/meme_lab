
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const generateBtn = document.getElementById("generateBtn");
const styleSelect = document.getElementById("styleSelect");
const captionList = document.getElementById("captionList");
const statusText = document.getElementById("status");
const descriptionText = document.getElementById("description");
const canvas = document.getElementById("memeCanvas");
const ctx = canvas.getContext("2d");
const downloadBtn = document.getElementById("downloadBtn");

let uploadedImage = null;
let selectedCaption = "";

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
        uploadedImage = new Image();

        uploadedImage.onload = () => {
            imagePreview.src = event.target.result;
            imagePreview.style.display = "block";
            drawMeme();
        };

        uploadedImage.src = event.target.result;
    };

    reader.readAsDataURL(file);
});


generateBtn.addEventListener("click", async () => {

    if (!imageInput.files.length) {
        alert("Please upload an image first!");
        return;
    }

    const formData = new FormData();

    formData.append("image", imageInput.files[0]);
    formData.append("style", styleSelect.value);

    generateBtn.disabled = true;
    generateBtn.textContent = "Thinking... ✨";
    statusText.textContent = "BLIP is analysing your image...";

    try {
        const response = await fetch("/generate", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Caption generation failed.");
        }

        descriptionText.textContent = "AI sees: " + data.description;
        captionList.innerHTML = "";
        selectedCaption = data.captions[0] || "";

        data.captions.forEach((caption) => {

            const card = document.createElement("div");
            card.className = "caption-card";

            const text = document.createElement("p");
            text.textContent = caption;

            const button = document.createElement("button");
            button.textContent = "Use this caption";

            button.addEventListener("click", () => {
                selectedCaption = caption;

                document.querySelectorAll(".caption-card")
                    .forEach(item => item.classList.remove("selected"));

                card.classList.add("selected");
                drawMeme();
            });

            card.appendChild(text);
            card.appendChild(button);
            captionList.appendChild(card);

            if (caption === selectedCaption) {
                card.classList.add("selected");
            }
        });

        drawMeme();

        statusText.textContent = "Your captions are ready! 💜";

        document.getElementById("results").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        statusText.textContent = error.message;

    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate captions ✨";
    }
});


function drawMeme() {

    if (!uploadedImage || !selectedCaption) return;

    const width = uploadedImage.naturalWidth;
    const height = uploadedImage.naturalHeight;

    const scale = Math.min(1, 1000 / Math.max(width, height));

    const imageWidth = Math.round(width * scale);
    const imageHeight = Math.round(height * scale);

    canvas.width = imageWidth;
    canvas.height = imageHeight + 110;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
        uploadedImage,
        0,
        0,
        imageWidth,
        imageHeight
    );

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, imageHeight, canvas.width, 110);

    ctx.fillStyle = "#302b36";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";

    const words = selectedCaption.split(" ");
    const lines = [];
    let line = "";

    words.forEach(word => {
        const testLine = line + word + " ";

        if (ctx.measureText(testLine).width > canvas.width - 40 && line) {
            lines.push(line.trim());
            line = word + " ";
        } else {
            line = testLine;
        }
    });

    if (line) lines.push(line.trim());

    const lineHeight = 32;
    let y = imageHeight + (110 - lines.length * lineHeight) / 2 + 25;

    lines.forEach(text => {
        ctx.fillText(text, canvas.width / 2, y);
        y += lineHeight;
    });
}


downloadBtn.addEventListener("click", () => {

    if (!uploadedImage || !selectedCaption) {
        alert("Please upload an image and choose a caption.");
        return;
    }

    drawMeme();

    const link = document.createElement("a");
    link.download = "my-meme.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
