'use client';

import { Modal } from './Modal';

function Example({ word, idx, cls }: { word: string; idx: number; cls: string }) {
  return (
    <div className="my-2 flex gap-1">
      {[...word].map((ch, i) => (
        <span
          key={i}
          className={`flex h-10 w-10 items-center justify-center rounded border-2 text-lg font-bold ${
            i === idx ? cls : 'border-slate-600 text-white'
          }`}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="როგორ ვითამაშოთ?" onClose={onClose}>
      <div className="space-y-3 text-sm leading-relaxed">
        <p>
          გამოიცანი <b>5-ასოიანი</b> ქართული სიტყვა <b>6 ცდაში</b>. ყოველი ცდის შემდეგ უჯრების ფერი გეტყვის, რამდენად ახლოს ხარ.
        </p>
        <Example word="ვარდი" idx={0} cls="bg-emerald-600 border-emerald-600 text-white" />
        <p>
          <b>ვ</b> სიტყვაშია და სწორ ადგილასაა.
        </p>
        <Example word="თოვლი" idx={2} cls="bg-amber-500 border-amber-500 text-white" />
        <p>
          <b>ვ</b> სიტყვაშია, მაგრამ სხვა ადგილას.
        </p>
        <Example word="ცხენი" idx={3} cls="bg-slate-600 border-slate-600 text-white" />
        <p>
          <b>ნ</b> სიტყვაში საერთოდ არ არის.
        </p>
        <hr className="border-slate-700" />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <b>📅 დღის სიტყვა</b> — ყველასთვის ერთი, დღეში ერთხელ.
          </li>
          <li>
            <b>🎯 ვარჯიში</b> — შეუზღუდავი თამაში შემთხვევითი სიტყვებით.
          </li>
          <li>კატეგორია ყოველთვის ჩანს, 💡 მინიშნება სიტყვის განმარტებას გაჩვენებს (−50 ქულა).</li>
          <li>ქულა: (7 − ცდების რაოდენობა) × 100. გამოცნობის შემდეგ გაიგებ საინტერესო ფაქტს ამ სიტყვაზე!</li>
          <li>შეგიძლია აკრიფო ფიზიკური კლავიატურითაც — ლათინური ასოები ავტომატურად გადაიქცევა ქართულად (Shift+T = თ, Shift+S = შ...).</li>
        </ul>
      </div>
    </Modal>
  );
}
