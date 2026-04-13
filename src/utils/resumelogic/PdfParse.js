import fs from "fs";

const ExtractTextFromPDF = async (filePath) => {
    try {
        const pdfModule = await import("pdf-parse");

        // handle both cases (important 💀)
        const pdfParse = pdfModule.default || pdfModule;

        const dataBuffer = fs.readFileSync(filePath);

        const pdfData = await pdfParse(dataBuffer);
        console.log("BUFFER:", dataBuffer);
console.log("PDF DATA:", pdfData);

        fs.unlinkSync(filePath);

        return pdfData.text;

    } catch (error) {
        console.log("PDF ERROR:", error);
        return "";
    }
};

export { ExtractTextFromPDF };