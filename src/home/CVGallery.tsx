import { CVCard } from '../app/components/CVCard';
import { levels, people, type Person } from '../app/cv/people';

/** First jobs, experienced and senior CVs taken in turn, so every stretch of the gallery shows a mix. */
const mixed: Person[] = (() => {
  const byLevel = levels.map((l) => people.filter((p) => p.level === l));
  const out: Person[] = [];
  for (let i = 0; out.length < people.length; i++) byLevel.forEach((list) => list[i] && out.push(list[i]));
  return out;
})();

/** Six example CVs, two from each level (first job, experienced, senior), standing still in a grid; three on phones. */
export function CVGallery() {
  return (
    <ul className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 xl:max-w-none xl:px-12">
      {mixed.slice(0, 6).map((p, i) => (
        // Phones show the first three (one per level); the rest are a tap away on the examples page.
        <li key={p.id} className={i >= 3 ? 'max-sm:hidden' : undefined}>
          <CVCard person={p} root="./" />
        </li>
      ))}
    </ul>
  );
}
