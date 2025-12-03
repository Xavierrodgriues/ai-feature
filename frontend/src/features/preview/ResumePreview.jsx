import { useSelector } from "react-redux";
import { useLayoutEffect, useRef, useState } from "react";
import ResumeContent from "./ResumeContent";

const A4_WIDTH = 794;
const A4_HEIGHT = 1123;
const MARGIN = 96;
const USABLE_HEIGHT = A4_HEIGHT - MARGIN * 2;

export default function ResumePreview() {
  const parsedResume = useSelector((state) => state.upload.parsedResume);
  const measureRef = useRef(null);
  const [pages, setPages] = useState([]);

  if (!parsedResume) {
    return <div className="text-center mt-10 text-red-600">No resume found. Upload again.</div>;
  }

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;

    const blocks = Array.from(root.querySelectorAll("[data-block]"));

    let pagesArr = [];
    let currentPage = [];
    let used = 0;

    blocks.forEach((block) => {
      const h = block.offsetHeight;

      if (used + h > USABLE_HEIGHT) {
        pagesArr.push([...currentPage]);
        currentPage = [];
        used = 0;
      }

      currentPage.push(block.outerHTML);
      used += h;
    });

    if (currentPage.length) pagesArr.push(currentPage);

    setPages(pagesArr);
  }, [parsedResume]);

  return (
    <div className="w-full flex flex-col items-center py-10 bg-gray-200">

      {/* Hidden measure container */}
      <div
        ref={measureRef}
        style={{
          position: "absolute",
          top: "-9999px",
          width: `${A4_WIDTH}px`,
          padding: `${MARGIN}px`,
          boxSizing: "border-box",
        }}
      >
        <ResumeContent data={parsedResume} />
      </div>

      {/* Pages */}
      {pages.map((page, index) => (
        <div
          key={index}
          className="bg-white shadow-xl mb-8"
          style={{
            width: `${A4_WIDTH}px`,
            height: `${A4_HEIGHT}px`,
            padding: `${MARGIN}px`,
            boxSizing: "border-box",
            overflow: "hidden",
          }}
          dangerouslySetInnerHTML={{ __html: page.join("") }}
        />
      ))}
    </div>
  );
}
