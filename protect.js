
import { createPdfToolkit } from "https://esm.sh/pdfstudio@0.4.0";

const pdfInput = document.getElementById("pdfFile");
const passwordInput = document.getElementById("pdfPassword");
const protectBtn = document.getElementById("protectBtn");
const status = document.getElementById("status");

let selectedPDF = null;

const toolkitPromise = createPdfToolkit();

pdfInput.addEventListener("change", function () {
    selectedPDF = pdfInput.files[0];

    status.textContent = "";

    protectBtn.disabled = !selectedPDF;
});

protectBtn.addEventListener("click", async function () {
    try {
        const password = passwordInput.value;

        if (!selectedPDF) {
            status.textContent = "Please select a PDF file.";
            return;
        }

        if (password.length < 6) {
            status.textContent = "Password must be at least 6 characters.";
            return;
        }

        protectBtn.disabled = true;
        status.textContent = "Protecting your PDF...";

        const toolkit = await toolkitPromise;

        const protectedPDF = await toolkit.lock(selectedPDF, {
            userPassword: password,
            keyLength: 256
        });

        const blob = new Blob([protectedPDF], {
            type: "application/pdf"
        });

        const downloadURL = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = downloadURL;
        link.download = "SHFX-Protected.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(function () {
            URL.revokeObjectURL(downloadURL);
        }, 1000);

        status.textContent =
            "Success! Your password-protected PDF has been downloaded.";

    } catch (error) {
        console.error(error);

        status.textContent =
            "Unable to protect this PDF. Please try another file.";

    } finally {
        protectBtn.disabled = !selectedPDF;
    }
});
