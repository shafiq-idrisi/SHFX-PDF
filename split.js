
const fileInput = document.getElementById("pdfFile");
const pageInfo = document.getElementById("pageInfo");
const splitPageInput = document.getElementById("splitPage");
const splitBtn = document.getElementById("splitBtn");
const status = document.getElementById("status");

let selectedFile = null;
let totalPages = 0;

// Check the selected PDF
fileInput.addEventListener("change", async function () {
    selectedFile = fileInput.files[0];
    splitBtn.disabled = true;
    status.textContent = "";
    totalPages = 0;

    if (!selectedFile) {
        pageInfo.textContent = "No PDF selected.";
        return;
    }

    try {
        const bytes = await selectedFile.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(bytes);

        totalPages = pdf.getPageCount();

        pageInfo.textContent = "Total pages: " + totalPages;

        splitPageInput.min = 1;
        splitPageInput.max = totalPages - 1;
        splitPageInput.value = "";

        status.textContent = "PDF loaded successfully.";

        updateButton();

    } catch (error) {
        pageInfo.textContent = "Unable to read this PDF.";
        status.textContent = "Please select a valid PDF file.";
        console.error(error);
    }
});

// Check the entered page number
function updateButton() {
    const splitAt = Number(splitPageInput.value);

    splitBtn.disabled =
        !selectedFile ||
        !totalPages ||
        !Number.isInteger(splitAt) ||
        splitAt < 1 ||
        splitAt >= totalPages;
}

splitPageInput.addEventListener("input", updateButton);

// Split the PDF
splitBtn.addEventListener("click", async function () {
    try {
        splitBtn.disabled = true;
        status.textContent = "Splitting your PDF...";

        const bytes = await selectedFile.arrayBuffer();
        const originalPdf = await PDFLib.PDFDocument.load(bytes);

        const splitAt = Number(splitPageInput.value);

        // Create first PDF
        const firstPdf = await PDFLib.PDFDocument.create();

        const firstPages = await firstPdf.copyPages(
            originalPdf,
            Array.from({ length: splitAt }, (_, i) => i)
        );

        firstPages.forEach(page => firstPdf.addPage(page));

        // Create second PDF
        const secondPdf = await PDFLib.PDFDocument.create();

        const secondPages = await secondPdf.copyPages(
            originalPdf,
            Array.from(
                { length: totalPages - splitAt },
                (_, i) => i + splitAt
            )
        );

        secondPages.forEach(page => secondPdf.addPage(page));

        // Download both PDFs
        async function downloadPdf(pdf, filename) {
            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes], {
                type: "application/pdf"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        await downloadPdf(firstPdf, "SHFX-Part-1.pdf");
        await downloadPdf(secondPdf, "SHFX-Part-2.pdf");

        status.textContent = "Success! Both PDF files are ready.";

    } catch (error) {
        console.error(error);
        status.textContent = "Unable to split this PDF. Please try again.";
    } finally {
        updateButton();
    }
});
