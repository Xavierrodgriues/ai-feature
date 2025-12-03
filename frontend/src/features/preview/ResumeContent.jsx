export default function ResumeContent({ data }) {
  return (
    <div className="text-black text-[14px] leading-[1.45]">

      <div data-block>
        <h1 className="text-3xl font-bold">{data.name}</h1>
      </div>

      <div data-block className="mt-4">
        <h2 className="font-bold text-lg border-b pb-1">Summary</h2>
        <p className="mt-2">{data.summary}</p>
      </div>

      <div data-block className="mt-6">
        <h2 className="font-bold text-lg border-b pb-1">Skills</h2>
        <ul className="list-disc ml-6 mt-2">
          {data.skills?.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>

      {data.experience?.map((job, i) => (
        <div data-block key={i} className="mt-6">
          <h2 className="font-bold text-lg border-b pb-1">Experience</h2>

          <p className="font-semibold mt-2">{job.title}</p>
          <p className="text-sm opacity-80">
            {job.company} • {job.startDate} – {job.endDate}
          </p>

          <ul className="list-disc ml-6 mt-2">
            {job.bullets?.map((b, j) => (
              <li key={j}>{b}</li>
            ))}
          </ul>
        </div>
      ))}

      {data.education?.map((ed, i) => (
        <div data-block key={i} className="mt-6">
          <h2 className="font-bold text-lg border-b pb-1">Education</h2>
          <p className="mt-2">{ed.degree} – {ed.institution}</p>
        </div>
      ))}

      <div data-block className="mt-6">
        <h2 className="font-bold text-lg border-b pb-1">Certifications</h2>
        <ul className="list-disc ml-6 mt-2">
          {data.certifications?.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </div>

    </div>
  );
}
