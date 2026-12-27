export const Problems = ({ problems }: { problems: string[] }) =>
  problems.length > 0 && (
    <ul class="problems">
      {problems.map((problem) => (
        <li>{problem}</li>
      ))}
    </ul>
  );
