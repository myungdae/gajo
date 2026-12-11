import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api } from "../api/client";

const TOKEN_KEY = "copilot-access-token";
const PRINCIPAL_KEY = "copilot-principal";

export const hapcheonReportHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY) || ""}`,
});

export default function HapcheonReportAccess({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [principal, setPrincipal] = useState<any>();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const verify = async (token: string) => {
    await api.get("/public/regional-network/hapcheon/change", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const stored = JSON.parse(sessionStorage.getItem(PRINCIPAL_KEY) || "null");
    if (!stored?.regions?.includes("hapcheon") && stored?.role !== "PLATFORM_ADMIN") throw new Error("scope");
    setPrincipal(stored);
    setAllowed(true);
  };

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY) || "";
    if (!token) {
      setChecking(false);
      return;
    }
    verify(token).catch(() => {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PRINCIPAL_KEY);
      setError("로그인이 만료되었거나 합천 열람 권한이 없습니다.");
    }).finally(() => setChecking(false));
  }, []);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setError("");
    try {
      const { data } = await api.post("/copilot/auth/login", { username, password });
      const principal = data?.principal;
      if (!data?.accessToken || !["VIEWER", "REGIONAL_MANAGER", "PLATFORM_ADMIN"].includes(principal?.role))
        throw new Error("role");
      sessionStorage.setItem(TOKEN_KEY, data.accessToken);
      sessionStorage.setItem(PRINCIPAL_KEY, JSON.stringify(principal));
      await verify(data.accessToken);
      setPassword("");
    } catch {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PRINCIPAL_KEY);
      setError("아이디·비밀번호 또는 합천 열람 권한을 확인해 주세요.");
    } finally {
      setChecking(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordMessage("");
    if (newPassword !== newPasswordConfirm) return setPasswordMessage("새 비밀번호가 서로 일치하지 않습니다.");
    if (newPassword.length < 12) return setPasswordMessage("새 비밀번호는 12자 이상으로 입력해 주세요.");
    try {
      await api.post("/copilot/auth/change-password", { currentPassword, newPassword }, { headers: hapcheonReportHeaders() });
      setCurrentPassword(""); setNewPassword(""); setNewPasswordConfirm("");
      setPasswordMessage("비밀번호가 변경되었습니다.");
    } catch (requestError: any) {
      setPasswordMessage(requestError?.response?.data?.message || "현재 비밀번호를 확인해 주세요.");
    }
  };

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(PRINCIPAL_KEY);
    setAllowed(false);
    setPrincipal(undefined);
  };

  if (allowed) return <>
    <div className="report-account-bar">
      <span>{principal?.username} · 합천 정책 리포트</span>
      <a href="/hapcheon/executive">요약 화면</a>
      <a href="/hapcheon/network-report">상세 네트워크</a>
      <details>
        <summary>내 비밀번호 변경</summary>
        <form onSubmit={changePassword}>
          <label>현재 비밀번호<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
          <label>새 비밀번호<input type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
          <label>새 비밀번호 확인<input type="password" autoComplete="new-password" minLength={12} value={newPasswordConfirm} onChange={(event) => setNewPasswordConfirm(event.target.value)} /></label>
          <button>변경</button>{passwordMessage && <p role="status">{passwordMessage}</p>}
        </form>
      </details>
      <button type="button" onClick={logout}>로그아웃</button>
    </div>
    {children}
  </>;
  return (
    <main className="report-access">
      <section>
        <small>HAPCHEON POLICY REPORT</small>
        <h1>합천 정책 리포트 로그인</h1>
        <p>합천군 담당자에게 발급된 계정으로 로그인해 주세요.</p>
        <form onSubmit={login}>
          <label>아이디<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} /></label>
          <label>비밀번호<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button disabled={checking || !username || !password}>{checking ? "확인 중…" : "로그인"}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        <small>최초 로그인 후 이 보고 화면에서 본인만의 비밀번호로 바꿀 수 있습니다.</small>
      </section>
    </main>
  );
}
