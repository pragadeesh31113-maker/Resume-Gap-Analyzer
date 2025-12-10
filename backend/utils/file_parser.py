# file_parser.py - Extract text from PDF and DOCX files

from pdfplumber import open as open_pdf
from docx import Document

def extract_text_from_docx(file_path):
    """
    Extract text from DOCX file

    Args:
        file_path (str): Path to the DOCX file

    Returns:
        str: Extracted text content
    """
    try:
        doc = Document(file_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])
    except Exception as error:
        print("Error extracting text from DOCX:", error)
        raise ValueError("Failed to read DOCX file. Please make sure it's a valid Word document.")

def extract_text_from_pdf(file_path):
    """
    Extract text from PDF file

    Args:
        file_path (str): Path to the PDF file

    Returns:
        str: Extracted text content
    """
    try:
        full_text = ""
        with open_pdf(file_path) as pdf:
            for page in pdf.pages:
                full_text += page.extract_text() + "\n\n"
        return full_text.strip()
    except Exception as error:
        print("Error extracting text from PDF:", error)
        raise ValueError("Failed to read PDF file. Please make sure it's a valid PDF document.")

def extract_text_from_file(file_path):
    """
    Main function to extract text from any supported file

    Args:
        file_path (str): Path to the file

    Returns:
        str: Extracted text content
    """
    extension = file_path.split(".")[-1].lower()

    if extension == "pdf":
        return extract_text_from_pdf(file_path)
    elif extension == "docx":
        return extract_text_from_docx(file_path)
    elif extension == "txt":
        try:
            with open(file_path, "r", encoding="utf-8") as file:
                return file.read()
        except Exception as error:
            print("Error reading text file:", error)
            raise ValueError("Failed to read TXT file. Please make sure it's a valid text document.")
    elif extension == "doc":
        raise ValueError("Please convert .doc files to .docx format")
    else:
        raise ValueError(f"Unsupported file type: .{extension}. Please upload PDF, DOCX, or TXT files.")