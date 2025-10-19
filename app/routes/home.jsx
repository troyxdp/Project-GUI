import {useState} from "react";

// Code adapted from my HYP
async function getMaskURL(imageFile) {
    if (imageFile !== null) {
        const url = `http://localhost:8000/upload-image/`;
        const uploadData = new FormData();
        uploadData.append("files", imageFile); // add file

        let message = "";
        try {
            const response = await fetch(url, {
                method: "POST",
                body: uploadData
            });
            if (!response.ok) {
                message = await response.json();
                throw new Error(message);
            }
            const reader = response.body.getReader();
            const streamResponse = new Response(
                new ReadableStream({
                    start(controller) {
                        return pump();
                        function pump() {
                            return reader.read().then(({ done, value }) => {
                                // When no more data needs to be consumed, close the stream
                                if (done) {
                                    controller.close();
                                    return;
                                }
                                // Enqueue the next data chunk into our target stream
                                controller.enqueue(value);
                                return pump();
                            });
                        }
                    }
                })
            );
            const blob = await streamResponse.blob();
            return URL.createObjectURL(blob);
        } catch (error) {
            console.error(error);
            return null;
        }
    } else {
        return null;
    }
}

export default function Home() {
    // Image upload stuff
    const [uploadImage, setUploadImage] = useState(null);
    const [uploadImageDisplayURL, setUploadImageDisplayURL] = useState("");
    const [maskImageURL, setMaskImageURL] = useState(null);
    const handleFileChange =  async (e) => {
        if (e.target.files) {
            setUploadImage(e.target.files[0]);
            setUploadImageDisplayURL(URL.createObjectURL(e.target.files[0]));
            const maskURL = await getMaskURL(e.target.files[0]);
            setMaskImageURL(maskURL);
        }
    };

    return(
    <>
        <h1 className="flex justify-center text-5xl mt-5">
        Safe Segmentation
        </h1>

        <h2 className="flex justify-center text-3xl mt-10 mb-2">
        Upload Image
        </h2>
        <div className="flex justify-center">
            <input name="imageInput" id="imageInput" type="file" onChange={handleFileChange} className="flex justify-center border-black rounded-sm border-1"></input>
        </div>

        {uploadImageDisplayURL &&
            <>
                <h2 className="flex justify-center text-3xl mt-10 mb-2">
                Original Image
                </h2>
                <div className="flex justify-center">
                    <img src={uploadImageDisplayURL} className="flex justify-center h-192 w-256"/>
                </div>
            </>
        }

        {maskImageURL &&
            <>
                <h2 className="flex justify-center text-3xl mt-10 mb-2">
                Output Image
                </h2>
                <div className="flex justify-center">
                    <img src={maskImageURL} className="flex justify-center h-192 w-256 mb-10"/>
                </div>
            </>
        }
    </>
    );
}
