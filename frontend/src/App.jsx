import { BrowserRouter, Routes, Route } from "react-router-dom";
import UploadResume from "./features/upload/UploadResume";
import ResumePreview from "./features/preview/ResumePreview";

export default function App() {
  return (
      <Routes>
        <Route path="/" element={<UploadResume />} />
        <Route path="/preview" element={<ResumePreview />} />
      </Routes>
  );
}