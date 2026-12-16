import { Placeholder, Table } from 'react-bootstrap';

// Skeleton de tabla para las vistas de administracion
export default function TableSkeleton({ columns = 4, rows = 5 }) {
  return (
    <Table responsive hover className="align-middle" aria-hidden="true">
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, i) => (
            <th key={i}>
              <Placeholder animation="glow">
                <Placeholder xs={6} />
              </Placeholder>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r}>
            {Array.from({ length: columns }).map((_, c) => (
              <td key={c}>
                <Placeholder animation="glow">
                  <Placeholder xs={c === columns - 1 ? 4 : 8} />
                </Placeholder>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
