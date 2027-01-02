import './Home.css';
import {useNavigate} from "react-router-dom"

export default function CommunitySection() {
  const navigate = useNavigate()
  return (
    <>
      <section className="hp-section hp-team" id="team">
        <div className="hp-team-copy">
          <p className="hp-eyebrow">POWERED BY STUDENTS</p>
          <h2>MADE POSSIBLE BY <span>THE COMMUNITY.</span></h2>
          <p>
            Panache S17 is organized by the VGU Student Council, bringing together students, teams and creators to build a shared campus celebration.
          </p>
        </div>
        <div className="hp-vgu">
          VGU
          <small>VIVEKANANDA<br />GLOBAL UNIVERSITY</small>
        </div>
      </section>

      <section className="hp-section" id="query">
        <div className="hp-query-box">
          <div>
            <p className="hp-eyebrow">NEED A HAND?</p>
            <h2>LET&apos;S TALK <span>PANACHE.</span></h2>
            <p>Have a question about events, participation or the festival? Reach out to the student council.</p>
          </div>
          <p onClick={()=> navigate("/query")} className="hp-btn hp-gold">Send a query ↗</p>
        </div>
      </section>
    </>
  );
}