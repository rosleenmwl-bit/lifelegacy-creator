"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ProductType } from "@/lib/types";

const prompts = [
  "What is a childhood memory your family should always remember?",
  "Describe a person who shaped your life.",
  "What do you want future generations to know about you?",
];

const MAX_PHOTOS = 50;

type Details = {
  full_name: string;
  email: string;
  birth_year: string;
  location: string;
  product_type: ProductType;
};

type UploadedPhoto = {
  url: string;
  caption: string;
};

export function IntakeForm() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [step, setStep] = useState(0);
  const [submissionId, setSubmissionId] = useState("");
  const [details, setDetails] = useState<Details>({
    full_name: "",
    email: "",
    birth_year: "",
    location: "",
    product_type: "album",
  });
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [photoCaption, setPhotoCaption] = useState("");
  const [memoryAnswers, setMemoryAnswers] = useState<string[]>(["", "", ""]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function saveDetails(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!details.full_name.trim()) {
      setError("Please enter the full name for this legacy project.");
      return;
    }

    setIsSaving(true);
    const payload = {
      full_name: details.full_name.trim(),
      email: details.email.trim() || null,
      birth_year: details.birth_year ? Number(details.birth_year) : null,
      location: details.location.trim() || null,
      product_type: details.product_type,
      status: "draft",
    };

    const request = submissionId
      ? supabase.from("submissions").update(payload).eq("id", submissionId).select("id").single()
      : supabase.from("submissions").insert(payload).select("id").single();

    const { data, error: saveError } = await request;
    setIsSaving(false);

    if (saveError || !data) {
      setError(saveError?.message ?? "Details could not be saved. Please try again.");
      return;
    }

    setSubmissionId(data.id);
    setStep(1);
  }

  async function handlePhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setError("");
    if (files.length === 0 || !submissionId) return;
    if (uploadedPhotos.length + files.length > MAX_PHOTOS) {
      setError(`You can upload a maximum of ${MAX_PHOTOS} pictures for one legacy project.`);
      event.target.value = "";
      return;
    }

    const nonImage = files.find((file) => !file.type.startsWith("image/"));
    if (nonImage) {
      setError("Please upload an image file.");
      event.target.value = "";
      return;
    }

    setIsSaving(true);
    const savedPhotos: UploadedPhoto[] = [];

    for (const [index, file] of files.entries()) {
      const extension = file.name.split(".").pop() ?? "jpg";
      const path = `${submissionId}/${Date.now()}-${index}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("legacy-photos").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

      let publicUrl = "";
      if (!uploadError) {
        publicUrl = supabase.storage.from("legacy-photos").getPublicUrl(path).data.publicUrl;
      } else {
        publicUrl = await readFileAsDataUrl(file);
      }

      const caption = photoCaption || file.name;
      const { error: photoError } = await supabase.from("photos").insert({
        submission_id: submissionId,
        storage_url: publicUrl,
        caption,
        decade: `Photo ${uploadedPhotos.length + savedPhotos.length + 1}`,
      });

      if (photoError) {
        setIsSaving(false);
        setError(photoError.message);
        event.target.value = "";
        return;
      }

      savedPhotos.push({ url: publicUrl, caption });
    }

    setIsSaving(false);
    setUploadedPhotos((current) => [...current, ...savedPhotos]);
    event.target.value = "";
  }

  async function saveMemories() {
    setError("");
    if (!submissionId) return;
    const answered = memoryAnswers
      .map((response, index) => ({ prompt: prompts[index], response: response.trim() }))
      .filter((item) => item.response.length > 0);

    if (answered.length === 0 || answered[0].response.length < 10) {
      setError("Please answer at least the first memory prompt with 10 or more characters.");
      return;
    }

    setIsSaving(true);
    await supabase.from("memories").delete().eq("submission_id", submissionId);
    const { error: memoryError } = await supabase.from("memories").insert(
      answered.map((item) => ({ ...item, submission_id: submissionId })),
    );
    setIsSaving(false);

    if (memoryError) {
      setError(memoryError.message);
      return;
    }

    setStep(3);
  }

  async function submitStory() {
    setError("");
    setIsSaving(true);
    const { error: statusError } = await supabase
      .from("submissions")
      .update({ status: "received" })
      .eq("id", submissionId);

    if (statusError) {
      setIsSaving(false);
      setError(statusError.message);
      return;
    }

    await fetch("/api/generate-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submission_id: submissionId }),
    }).catch(() => null);

    setIsSaving(false);
    router.push(`/submissions/${submissionId}`);
    router.refresh();
  }

  return (
    <div>
      <div className="stepper">
        {["Details", "Photos", "Memories", "Confirm"].map((label, index) => (
          <div className={index === step ? "step active" : "step"} key={label}>{label}</div>
        ))}
      </div>

      {error ? <div className="state error">{error}</div> : null}

      {step === 0 ? (
        <form className="form-panel" onSubmit={saveDetails}>
          <div className="field">
            <label htmlFor="full_name">Full name</label>
            <input id="full_name" value={details.full_name} onChange={(event) => setDetails({ ...details, full_name: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="birth_year">Birth year</label>
            <input id="birth_year" inputMode="numeric" value={details.birth_year} onChange={(event) => setDetails({ ...details, birth_year: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="location">Location</label>
            <input id="location" value={details.location} onChange={(event) => setDetails({ ...details, location: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="product_type">Project type</label>
            <select id="product_type" value={details.product_type} onChange={(event) => setDetails({ ...details, product_type: event.target.value as ProductType })}>
              <option value="album">Legacy Album</option>
              <option value="video">Legacy Video</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="button primary" disabled={isSaving}>{isSaving ? "Saving..." : "Next"}</button>
          </div>
        </form>
      ) : null}

      {step === 1 ? (
        <section className="form-panel">
          <div className="field">
            <label htmlFor="caption">Shared caption for this batch</label>
            <input id="caption" value={photoCaption} onChange={(event) => setPhotoCaption(event.target.value)} placeholder="Grandma at the lake, 1972" />
          </div>
          <div className="field">
            <label htmlFor="photo">Upload pictures</label>
            <input id="photo" type="file" accept="image/*" multiple onChange={handlePhotos} />
            <p className="field-hint">
              Add up to {MAX_PHOTOS} pictures. You have uploaded {uploadedPhotos.length} of {MAX_PHOTOS}.
            </p>
          </div>
          {uploadedPhotos.length > 0 ? (
            <div className="photo-grid">
              {uploadedPhotos.map((photo, index) => (
                <figure className="photo-tile" key={`${photo.url}-${index}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={photo.caption || `Uploaded picture ${index + 1}`} />
                  <p>{photo.caption || `Uploaded picture ${index + 1}`}</p>
                </figure>
              ))}
            </div>
          ) : null}
          <div className="form-actions">
            <button className="button secondary" onClick={() => setStep(0)}>Back</button>
            <button className="button primary" disabled={uploadedPhotos.length === 0 || isSaving} onClick={() => setStep(2)}>Next</button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="form-panel">
          {prompts.map((prompt, index) => (
            <div className="field" key={prompt}>
              <label htmlFor={`memory-${index}`}>{prompt}</label>
              <textarea id={`memory-${index}`} value={memoryAnswers[index]} onChange={(event) => {
                const next = [...memoryAnswers];
                next[index] = event.target.value;
                setMemoryAnswers(next);
              }} />
            </div>
          ))}
          <div className="form-actions">
            <button className="button secondary" onClick={() => setStep(1)}>Back</button>
            <button className="button primary" disabled={isSaving} onClick={saveMemories}>{isSaving ? "Saving..." : "Next"}</button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="form-panel">
          <h2>Confirm your story</h2>
          <div className="review-list">
            <div className="review-item"><strong>Name</strong><p>{details.full_name}</p></div>
            <div className="review-item"><strong>Project</strong><p>{details.product_type === "album" ? "Legacy Album" : "Legacy Video"}</p></div>
            <div className="review-item"><strong>Photos</strong><p>{uploadedPhotos.length} uploaded picture{uploadedPhotos.length === 1 ? "" : "s"}</p></div>
            <div className="review-item"><strong>First memory</strong><p>{memoryAnswers.find(Boolean)}</p></div>
          </div>
          <div className="form-actions">
            <button className="button secondary" onClick={() => setStep(2)}>Back</button>
            <button className="button primary" disabled={isSaving} onClick={submitStory}>{isSaving ? "Submitting..." : "Submit My Story"}</button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
