
const fileInput = document.getElementById("pdfFiles");
const fileList = document.getElementById("fileList");
const mergeBtn = document.getElementById("mergeBtn");
const status = document.getElementById("status");

let selectedFiles = [];

fileInput.addEventListener("change", function () {

    selectedFiles = Array.from(fileInput.files);

    fileList.innerHTML = "";

    if (selectedFiles.length === 0) {
        fileList.textContent = "No files selected.";
        mergeBtn.disabled = true;
        return;
    }

    selectedFiles.forEach(function (file, index) {

        const item = document.createElement("div");

        item.textContent =
            (index + 1) + ". " + file.name;

        fileList.appendChild(item);

    });

    mergeBtn.disabled = selectedFiles.length < 2;

    status.textContent =
        selectedFiles.length < 2
        ? "Please select at least 2 PDF files."
        : selectedFiles.length + " files ready to merge.";

});


mergeBtn.addEventListener("click", async function () {

    try {

        mergeBtn.disabled = true;
        status.textContent = "Merging your PDF files...";

        const mergedPdf = await PDFLib.PDFDocument.create();

        for (const file of selectedFiles) {

            const bytes = await file.arrayBuffer();

            const pdf = await PDFLib.PDFDocument.load(bytes);

            const pages = await mergedPdf.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            pages.forEach(function (page) {
                mergedPdf.addPage(page);
            });

        }

        const mergedBytes = await mergedPdf.save();

        const blob = new Blob(
            [mergedBytes],
            { type: "application/pdf" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "SHFX-Merged.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);

        status.textContent =
            "Success! Your merged PDF has been downloaded.";

    } catch (error) {

        console.error(error);

        status.textContent =
            "Unable to merge these files. Please check that they are valid PDFs.";

    } finally {

        mergeBtn.disabled = selectedFiles.length < 2;

    }

});
