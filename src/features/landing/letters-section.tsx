import Image from "next/image";
import { Countdown } from "./countdown";

const grandchildren = [
  ["p-girl", "Lucy"],
  ["p-boy", "Oliver"],
  ["p-baby", "Rose"],
  ["p-boy2", "Theo"],
  ["p-girl2", "Mia"],
  ["p-baby2", "Noah"],
];

const waiting = [
  { photo: "p-boy", name: "For Oliver", text: "From Dad, for his first day at secondary school.", opens: "2027" },
  { photo: "p-baby", name: "For Rose", text: "From Mum, for her sixth birthday.", opens: "2029" },
];

export function LettersSection() {
  return (
    <section className="later-sec" id="letters" aria-labelledby="later-title">
      {/* eslint-disable-next-line @next/next/no-img-element -- a drawing: there is nothing for next/image to resize */}
      <img className="rings-faint" src="/landing/rings-behind-letters.svg" alt="" loading="lazy" />
      <div className="wrap">
        <div className="sec-head">
          <h2 id="later-title">
            Words that <em>wait.</em>
          </h2>
          <p>
            Write to someone you love, for a day that hasn’t come yet. The letter stays sealed until the birthday, the wedding
            or the first day of school it was meant for.
          </p>
        </div>
        <div className="next">
          <div className="from">
            <div className="por">
              <Image src="/photos/p-grandma.jpg" alt="Grandma Eleanor" width={168} height={168} />
            </div>
            <p>
              <b>From Grandma Eleanor</b>, for all the grandchildren. It opens on Christmas Eve.
            </p>
          </div>
          <Countdown />
          <div className="forthem">
            <div className="faces">
              {grandchildren.map(([photo, name]) => (
                <Image key={photo} src={`/photos/${photo}.jpg`} alt={name} width={88} height={88} />
              ))}
            </div>
            <p>For Lucy, Oliver, Rose, Theo, Mia &amp; Noah</p>
          </div>
          <div className="queue">
            {waiting.map((letter) => (
              <div key={letter.name} className="row">
                <Image src={`/photos/${letter.photo}.jpg`} alt="" width={104} height={104} />
                <span>
                  <b>{letter.name}</b>
                  <small>{letter.text}</small>
                </span>
                <span className="n">
                  {letter.opens}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
