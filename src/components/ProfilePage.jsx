import ProfileBox from "./ProfileBox";

export default function ProfilePage(props) {
  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>{props.role === "최고관리자" ? "본사정보 관리" : "내 업체정보"}</h2>
          <p>{props.role === "최고관리자" ? "여기에 저장한 상호명·사업자등록번호·직인이 모든 기사 작업일지와 문서에 적용됩니다." : "모든 작업일지와 문서는 본사 업체정보로 통일됩니다."}</p>
        </div>
        <button className="text-button" onClick={props.onBack}>뒤로</button>
      </div>
      <ProfileBox {...props} forceOpen readOnly={props.role !== "최고관리자"} />
    </section>
  );
}
