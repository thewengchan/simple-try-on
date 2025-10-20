
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { DownloadIcon, SparklesIcon, AlertTriangleIcon } from './components/Icons';
import { generateTryOnImage } from './services/geminiService';
import { fileToGenerativePart } from './utils/fileUtils';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [clothingImage, setClothingImage] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!modelImage || !clothingImage) {
      setError('Please upload both a model and a clothing image.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const modelPart = await fileToGenerativePart(modelImage);
      const clothingPart = await fileToGenerativePart(clothingImage);
      
      const resultBase64 = await generateTryOnImage(modelPart, clothingPart);
      setGeneratedImage(`data:image/png;base64,${resultBase64}`);

    } catch (err) {
      console.error(err);
      setError('Failed to generate image. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  }, [modelImage, clothingImage]);
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'virtual-try-on.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Virtual Try-On Studio
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            See it on before you buy it. Upload a model and clothing to generate a try-on image.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="flex flex-col gap-6 p-6 bg-gray-800/50 rounded-2xl shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-center text-gray-100 border-b border-gray-600 pb-4">Upload Your Images</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploader
                id="model-image"
                label="Model Image"
                onFileSelect={setModelImage}
              />
              <ImageUploader
                id="clothing-image"
                label="Clothing Image"
                onFileSelect={setClothingImage}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!modelImage || !clothingImage || isLoading}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  Generate Try-On
                </>
              )}
            </button>
          </div>

          {/* Output Section */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-800/50 rounded-2xl shadow-lg border border-gray-700 min-h-[400px]">
             <h2 className="text-2xl font-bold text-center text-gray-100 border-b border-gray-600 pb-4 w-full mb-4">Generated Image</h2>
            {isLoading && (
              <div className="text-center">
                <Spinner className="w-12 h-12 text-purple-400" />
                <p className="mt-4 text-gray-400">AI is working its magic... Please wait.</p>
              </div>
            )}
            {error && (
              <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                <AlertTriangleIcon className="mx-auto mb-2" />
                <strong>Error:</strong> {error}
              </div>
            )}
            {generatedImage && !isLoading && (
              <div className="w-full flex flex-col items-center gap-4">
                <img
                  src={generatedImage}
                  alt="Generated try-on"
                  className="rounded-lg shadow-2xl max-w-full max-h-[400px] object-contain border-2 border-purple-500"
                />
                 <button
                  onClick={handleDownload}
                  className="mt-4 w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
                >
                  <DownloadIcon />
                  Download Image
                </button>
              </div>
            )}
            {!generatedImage && !isLoading && !error && (
              <div className="text-center text-gray-500">
                <p>Your generated image will appear here.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
