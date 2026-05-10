import os

def get_file_extension(filename: str):
    return filename.split(".")[-1].lower()