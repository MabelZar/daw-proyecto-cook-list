import { Card, Col, Placeholder } from 'react-bootstrap';

export default function RecipeSkeletonCard() {
  return (
    <Col xs={12} sm={6} lg={4}>
      <Card className="h-100 shadow-sm">
        <Card.Body>
          <Placeholder as={Card.Title} animation="glow">
            <Placeholder xs={7} />
          </Placeholder>
          <Placeholder as="div" animation="glow" className="mb-2">
            <Placeholder xs={4} /> <Placeholder xs={3} />
          </Placeholder>
          <Placeholder as="Card.Text" animation="glow">
            <Placeholder xs={12} />
            <Placeholder xs={10} />
          </Placeholder>
        </Card.Body>
        <Card.Footer>
          <Placeholder animation="glow">
            <Placeholder xs={4} /> <Placeholder xs={3} /> <Placeholder xs={2} />
          </Placeholder>
        </Card.Footer>
      </Card>
    </Col>
  );
}
