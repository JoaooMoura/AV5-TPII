import css from "../../styles/pages/paysandu.module.css";

export function Paysandu() {
  return (
    <main className={css.page}>
      
            <video
              className={css.video}
              src="/paysandu/paysandu.mp4"
              autoPlay
              controls
              muted
            >
            </video>

    </main>
  );
}
