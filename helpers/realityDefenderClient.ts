export interface RDUploadResponse {
  requestId: string;
}

export interface RDResultResponse {
  status: string;
  result: {
    is_deepfake: boolean;
    confidence: number;
    faces_detected: number;
    analysis: string;
  };
}

/**
 * Upload file to Next.js backend (which handles Reality Defender)
 */
export async function uploadToRD(media: File | Blob): Promise<string> {
  const formData = new FormData();
  formData.append("file", media);

  const res = await fetch("/api/reality/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error("Upload failed");

  const data = (await res.json()) as RDUploadResponse;
  return data.requestId;
}

/**
 * Poll backend for Reality Defender result
 */
export async function pollRDResult(requestId: string): Promise<RDResultResponse> {
  while (true) {
    const res = await fetch(`/api/reality/result?requestId=${requestId}`);
    if (!res.ok) throw new Error("Polling failed");

    const data = (await res.json()) as RDResultResponse;

    if (data.status === "completed") return data;

    // Wait 2 seconds before polling again
    await new Promise((r) => setTimeout(r, 2000));
  }
}
