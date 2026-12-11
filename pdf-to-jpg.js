
const pdfInput = document.getElementById("pdfFile");
const pageList = document.getElementById("pageList");
const convertBtn = document.getElementById("convertBtn");
const status = document.getElementById("status");

let selectedPDF = null;

// Select PDF file
pdfInput.addEventListener("change", function () {
    selectedPDF = pdfInput.files[0];

    pageList.innerHTML = "";
    status.textContent = "";

    if (!selectedPDF) {
        convertBtn.disabled = true;
        return;
    }

    convertBtn.disabled = false;
    status.textContent = "PDF selected: " + selectedPDF.name;
});

// Convert PDF pages into JPG images
convertBtn.addEventListener("click", async function () {
    try {
        convertBtn.disabled = true;
        status.textContent = "Loading PDF...";

        const fileData = await selectedPDF.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: fileData
        }).promise;

        pageList.innerHTML = "<h3>Converted Pages:</h3>";

        for (let i = 1; i <= pdf.numPages; i++) {
            status.textContent =
                "Converting page " + i + " of " + pdf.numPages + "...";

            const page = await pdf.getPage(i);

            const viewport = page.getViewport({ scale: 2 });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;

            const imageURL = canvas.toDataURL("image/jpeg", 0.92);

            const link = document.createElement("a");
            link.href = imageURL;
            link.download = "SHFX-Page-" + i + ".jpg";
            link.textContent = "Download Page " + i + " JPG";

            link.style.display = "block";
            link.style.margin = "10px 0";

            pageList.appendChild(link);
        }

        status.textContent =
            "Success! All " + pdf.numPages + " pages converted.";

    } catch (error) {
        console.error(error);
        status.textContent =
            "Unable to convert PDF. Please try another file.";
    } finally {
        convertBtn.disabled = !selectedPDF;
    }
});
