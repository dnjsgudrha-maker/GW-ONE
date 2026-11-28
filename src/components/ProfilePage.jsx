import ProfileBox from "./ProfileBox";

export default function ProfilePage(props) {
  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>내 업체정보</h2>
          <p>로그인 계정에 저장한 상호명·사업자등록번호·직인이 신규 작업일지와 문서에 적용됩니다.</p>
        </div>
        <button className="text-button" onClick={props.onBack}>뒤로</button>
      </div>
      <ProfileBox {...props} forceOpen />
    </section>
  );
}
