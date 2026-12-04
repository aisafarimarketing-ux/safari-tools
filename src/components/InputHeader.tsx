export default function InputHeader({ title }: { title: string }) {
  return (
    <h2 style={{ font: '800 24px/1.1 var(--f-display)', margin: '0 0 10px', color: 'var(--ink)' }}>{title}</h2>
  );
}
