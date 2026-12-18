import { useEffect, useRef, useState } from "react";

import { BrandBackdrop } from "./BrandBackdrop";

const friendReflections = [
  { name: "Aaron K.", quote: "It looks like a great piece of clothing first. Then someone spots the reference, and you both know." },
  { name: "Raúl G.", quote: "I would wear the quiet version all week, then save the big graphic for game night." },
  { name: "Alba M.", quote: "The best detail is the one another fan recognises without needing an explanation." },
] as const;

export function AboutCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const [reflectionIndex, setReflectionIndex] = useState(0);

  useEffect(() => {
    if (slide !== 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setReflectionIndex((current) => (current + 1) % friendReflections.length), 10000);
    return () => window.clearTimeout(timer);
  }, [slide, reflectionIndex]);

  const goTo = (index: number) => {
    const next = Math.max(0, Math.min(3, index));
    setSlide(next);
    const element = track.current;
    if (element) element.scrollTo({
      left: element.clientWidth * next,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className="rift-about" id="about" aria-labelledby="about-heading">
      <BrandBackdrop ambient />
      <div className="rift-about-top"><p className="rift-kicker">03 / The idea behind RIFTLINE</p><span>0{slide + 1} / 04</span></div>
      <div className="rift-about-track" ref={track} role="region" aria-roledescription="carousel" aria-label="About RIFTLINE" onScroll={(event) => {
        const index = Math.round(event.currentTarget.scrollLeft / Math.max(1, event.currentTarget.clientWidth));
        setSlide((current) => current === index ? current : index);
      }}>
        <article className="rift-about-slide rift-about-intro" aria-label="Our story">
          <div><span className="rift-about-slide-label">01 / WHAT WE BELIEVE</span><h2 id="about-heading">THE STORIES<br />STAY WITH <em>US.</em></h2></div>
          <div className="rift-about-slide-copy"><p className="rift-about-lead">For the worlds we never quite leave.</p><p>RIFTLINE turns the culture we love into clothes made for everyday life. We create original pieces for people who see a world in a symbol, a colour or a single line.</p><p>Made for fans who carry the story with them.</p><a href="#worlds">Find your world <span aria-hidden="true">↘</span></a></div>
        </article>
        <article className="rift-about-slide rift-about-system" aria-label="Our worlds and styles">
          <div><span className="rift-about-slide-label">02 / HOW WE WEAR IT</span><h2>YOUR WORLD.<br /><em>YOUR VOLUME.</em></h2><p>One wardrobe, many ways to belong. Follow a world, then choose how loudly you want to show it.</p></div>
          <div className="rift-about-taxonomy"><div><span>THE WORLDS</span><strong>ANIME / GAMING / FANTASY</strong><p>Three starting points for the stories and play we love. A piece can live in more than one.</p></div><div><span>THE VOLUME</span><strong>QUIET / LOUD</strong><p>From a subtle chest mark to an expressive back print. Both belong in everyday clothing.</p></div></div>
        </article>
        <article className="rift-about-slide rift-about-voice" aria-label="Reflections from friends of RIFTLINE">
          <div><span className="rift-about-slide-label">03 / EARLY IMPRESSIONS</span><h2>RECOGNISED<br /><em>BY YOUR PEOPLE.</em></h2></div>
          <div className="rift-about-quote"><blockquote key={reflectionIndex}>{friendReflections[reflectionIndex].quote}</blockquote><div className="rift-review-bottom"><p>{friendReflections[reflectionIndex].name} <span>/ FRIEND OF RIFTLINE</span></p><div className="rift-review-dots" role="group" aria-label="Friends' reflections">{friendReflections.map((_, index) => <button key={index} type="button" aria-label={`Show reflection ${index + 1}`} aria-pressed={reflectionIndex === index} onClick={() => setReflectionIndex(index)}><span className={slide === 2 && reflectionIndex === index ? "rift-review-progress is-running" : "rift-review-progress"} key={`${slide}-${reflectionIndex}-${index}`} /></button>)}</div></div></div>
        </article>
        <article className="rift-about-slide rift-about-quality" aria-label="Our product standards">
          <div><span className="rift-about-slide-label">04 / THE STANDARD</span><h2>GOOD STORIES.<br /><em>GOOD CLOTHES.</em></h2><p>Our goal is simple: a piece you reach for because it feels right, and keep because the idea behind it still matters.</p></div>
          <div className="rift-about-quality-list"><div><span>01 / FABRIC & FIT</span><p>Evaluate fibre composition, weight, hand feel, shape and seams before a garment makes the cut.</p></div><div><span>02 / PRINT & FINISH</span><p>Check print placement, detail and wash durability on samples before release.</p></div><div><span>03 / DESIGN WITH INTENT</span><p>Build each graphic for the garment itself: proportion, colour and how it reads from near and far.</p></div></div>
        </article>
      </div>
      <div className="rift-about-controls"><button type="button" onClick={() => goTo(slide - 1)} disabled={slide === 0} aria-label="Previous About panel">←</button><div className="rift-about-dots">{[0, 1, 2, 3].map((index) => <button key={index} type="button" onClick={() => goTo(index)} aria-label={`Go to About panel ${index + 1}`} aria-current={slide === index ? "step" : undefined} />)}</div><button type="button" onClick={() => goTo(slide + 1)} disabled={slide === 3} aria-label="Next About panel">→</button></div>
    </section>
  );
}
