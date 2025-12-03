import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import {
  uploadStart,
  uploadSuccess,
  uploadFailure,
  setParsedResume
} from "../../store";
import { useNavigate } from "react-router-dom";

export default function UploadResume() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { status, lastPreview, error } = useSelector(
    (state) => state.upload
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const file = e.target.resume?.files?.[0];

    if (!file) {
      alert("Please select a PDF or DOCX file");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      dispatch(uploadStart());

      const res = await axios.post(
        "http://localhost:4000/api/upload-resume",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      dispatch(setParsedResume(res.data.parsedData));
      dispatch(uploadSuccess(res.data.parsedPreview));

      navigate("/preview"); // Go to A4 preview page

    } catch (err) {
      console.error(err);
      dispatch(uploadFailure(err?.response?.data?.error || "Upload failed"));
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white shadow-lg rounded-xl p-6 mt-10">
      <h1 className="text-2xl font-bold mb-4">Upload Resume (PDF / DOCX)</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="file"
          name="resume"
          accept=".pdf,.doc,.docx"
          className="block w-full text-sm text-slate-700
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-md file:border-0
                     file:text-sm file:font-semibold
                     file:bg-indigo-50 file:text-indigo-700
                     hover:file:bg-indigo-100"
        />

        <button
          type="submit"
          disabled={status === "loading"}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
        >
          {status === "loading" ? "Uploading..." : "Upload & Parse"}
        </button>
      </form>

      <div className="mt-4 text-sm">
        {status === "succeeded" && (
          <p className="text-green-700">
            ✅ Successfully parsed!
            {lastPreview && (
              <span className="block mt-1">
                Name detected: <strong>{lastPreview}</strong>
              </span>
            )}
          </p>
        )}

        {status === "failed" && (
          <p className="text-red-600">❌ {error}</p>
        )}
      </div>
    </div>
  );
}