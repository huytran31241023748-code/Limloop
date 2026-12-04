import Link from "next/link";
export default function NotFound() {
  return (
    <main className="container empty">
      <h1>Trang bạn tìm chưa có ở đây.</h1>
      <Link className="button" href="/">
        Về trang chủ
      </Link>
    </main>
  );
}
