"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="container empty">
      <h1>Chưa thể tải nội dung</h1>
      <p>Vui lòng thử lại trong ít phút.</p>
      <button onClick={reset}>Thử lại</button>
    </main>
  );
}
