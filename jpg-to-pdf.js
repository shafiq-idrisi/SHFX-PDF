
const imageInput = document.getElementById("imageFiles");
const imageList = document.getElementById("imageList");
const convertBtn = document.getElementById("convertBtn");
const status = document.getElementById("status");

let selectedImages = [];

// Display selected images
imageInput.addEventListener("change", function () {
    selectedImages = Array.from(imageInput.files);

    imageList.innerHTML = "";
    status.textContent = "";

    if (selectedImages.length === 0) {
        imageList.textContent = "No images selected.";
        convertBtn.disabled = true;
        return;
    }

    selectedImages.forEach(function (image, index) {
        const item = document.createElement("div");

        item.textContent =
            (index + 1) + ". " + image.name;

        imageList.appendChild(item);
    });

    convertBtn.disabled = false;

    status.textContent =
        selectedImages.length + " images ready to convert.";
});

// Convert images into PDF
convertBtn.addEventListener("click", async function () {
    try {
        convertBtn.disabled = true;
        status.textContent = "Creating your PDF...";

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "px",
            format: "a4"
        });

        for (let i = 0; i < selectedImages.length; i++) {
            const image = selectedImages[i];

            status.textContent =
                "Processing image " + (i + 1) +
                " of " + selectedImages.length + "...";

            const imageURL = URL.createObjectURL(image);

            try {
                const img = new Image();

                await new Promise(function (resolve, reject) {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = imageURL;
                });

                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();

                const scale = Math.min(
                    pageWidth / img.width,
                    pageHeight / img.height
                );

                const width = img.width * scale;
                const height = img.height * scale;

                if (i > 0) {
                    pdf.addPage();
                }

                const x = (pageWidth - width) / 2;
                const y = (pageHeight - height) / 2;

                pdf.addImage(
                    img,
                    image.type === "image/png" ? "PNG" : "JPEG",
                    x,
                    y,
                    width,
                    height
                );

            } finally {
                URL.revokeObjectURL(imageURL);
            }
        }

        pdf.save("SHFX-Images.pdf");

        status.textContent =
            "Success! Your PDF has been downloaded.";

    } catch (error) {
        console.error(error);

        status.textContent =
            "Unable to convert images. Please try again.";
    } finally {
        convertBtn.disabled = selectedImages.length === 0;
    }
});
