import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Form, InputGroup, Modal, Table } from 'react-bootstrap';
import { useToast } from '../../context/useToast';
import { useAuth } from '../../context/useAuth';
import {
  createUser,
  deactivateUser,
  findUsersByName,
  getUsers,
  updateUser,
} from '../../services/userService';
import { getRoles } from '../../services/roleService';
import { getErrorMessage, getFieldErrors } from '../../services/errorUtils';
import TableSkeleton from '../../components/TableSkeleton';
import ConfirmModal from '../../components/ConfirmModal';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  familySize: '',
  birthDate: '',
  roleId: '',
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');

  // Modal de alta/edicion
  const [editing, setEditing] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [userToDeactivate, setUserToDeactivate] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  useEffect(() => {
    let active = true;
    getRoles()
      .then((data) => active && setRoles(data))
      .catch(() => active && setRoles([]));
    return () => {
      active = false;
    };
  }, []);

  // Carga y busqueda por nombre con debounce
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const request = search.trim() ? findUsersByName(search.trim()) : getUsers();
      request
        .then((data) => {
          if (!active) return;
          setUsers(data);
          setLoadError(null);
        })
        .catch((err) => {
          if (!active) return;
          setLoadError(getErrorMessage(err));
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, search ? 350 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  const openCreate = () => {
    setFieldErrors({});
    setFormError(null);
    setEditing({ id: null, ...EMPTY_FORM });
  };

  // Edicion: solo nombre, familySize y birthDate (UserUpdateDto)
  const openEdit = (user) => {
    setFieldErrors({});
    setFormError(null);
    setEditing({
      id: user.id,
      name: user.name,
      email: user.email,
      password: '',
      familySize: String(user.familySize),
      birthDate: user.birthDate || '',
      roleId: String(user.roleId),
    });
  };

  const handleFormChange = (e) => {
    setEditing({ ...editing, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);
    try {
      if (editing.id) {
        await updateUser(editing.id, {
          name: editing.name,
          familySize: Number(editing.familySize),
          birthDate: editing.birthDate,
        });
        showSuccess(`Usuario "${editing.name}" actualizado.`);
      } else {
        await createUser({
          name: editing.name,
          email: editing.email,
          password: editing.password,
          familySize: Number(editing.familySize),
          birthDate: editing.birthDate || null,
          roleId: Number(editing.roleId),
        });
        showSuccess(`Usuario "${editing.name}" creado.`);
      }
      setEditing(null);
      const data = search.trim() ? await findUsersByName(search.trim()) : await getUsers();
      setUsers(data);
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (mapped) {
        setFieldErrors(mapped);
        setFormError('Revisa los campos marcados del formulario.');
      } else {
        setFormError(getErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!userToDeactivate) return;
    setIsDeactivating(true);
    try {
      await deactivateUser(userToDeactivate.id);
      // Borrado logico: se marca inactivo en el listado
      setUsers((list) =>
        list.map((u) => (u.id === userToDeactivate.id ? { ...u, active: false } : u))
      );
      showSuccess(`Usuario "${userToDeactivate.name}" desactivado.`);
      setUserToDeactivate(null);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsDeactivating(false);
    }
  };

  const sortedUsers = useMemo(
    () => [...(users || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [users]
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Usuarios</h2>
        <Button variant="primary" onClick={openCreate}>
          + Nuevo usuario
        </Button>
      </div>

      <Form.Group className="mb-4" controlId="adminUserSearch">
        <Form.Label className="visually-hidden">Buscar usuario</Form.Label>
        <InputGroup>
          <InputGroup.Text aria-hidden="true">🔍</InputGroup.Text>
          <Form.Control
            type="search"
            placeholder="Buscar por nombre (ej. Mabel)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
      </Form.Group>

      {isLoading && <TableSkeleton columns={6} />}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {!isLoading && !loadError && sortedUsers.length === 0 && (
        <Alert variant="info">No hay usuarios que coincidan con la busqueda.</Alert>
      )}

      {!isLoading && !loadError && sortedUsers.length > 0 && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Email</th>
              <th scope="col">Rol</th>
              <th scope="col">Miembros</th>
              <th scope="col">Estado</th>
              <th scope="col" className="text-end">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((user) => (
              <tr key={user.id} className={user.active ? '' : 'table-light'}>
                <td className="fw-semibold">{user.name}</td>
                <td>{user.email}</td>
                <td>{user.roleName}</td>
                <td>{user.familySize}</td>
                <td>
                  {user.active ? (
                    <Badge bg="success">Activo</Badge>
                  ) : (
                    <Badge bg="secondary">Inactivo</Badge>
                  )}
                </td>
                <td className="text-end">
                  <div className="d-flex gap-2 justify-content-end">
                    <Button variant="outline-secondary" size="sm" onClick={() => openEdit(user)}>
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setUserToDeactivate(user)}
                      disabled={!user.active || user.id === currentUser?.id}
                    >
                      Desactivar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={Boolean(editing)} onHide={() => setEditing(null)} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{editing?.id ? 'Editar usuario' : 'Nuevo usuario'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group className="mb-3" controlId="userName">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={editing?.name || ''}
                onChange={handleFormChange}
                required
                maxLength={150}
                isInvalid={Boolean(fieldErrors.name)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.name || 'El nombre es obligatorio.'}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="userEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={editing?.email || ''}
                onChange={handleFormChange}
                required={!editing?.id}
                disabled={Boolean(editing?.id)}
                placeholder="usuario@ejemplo.com"
                isInvalid={Boolean(fieldErrors.email)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.email || 'Introduce un email valido.'}
              </Form.Control.Feedback>
              {editing?.id && (
                <Form.Text className="text-muted">El email no se puede modificar.</Form.Text>
              )}
            </Form.Group>

            {!editing?.id && (
              <Form.Group className="mb-3" controlId="userPassword">
                <Form.Label>Contrasena</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={editing?.password || ''}
                  onChange={handleFormChange}
                  required
                  minLength={8}
                  maxLength={100}
                  isInvalid={Boolean(fieldErrors.password)}
                />
                <Form.Control.Feedback type="invalid">
                  {fieldErrors.password || 'Minimo 8 caracteres.'}
                </Form.Control.Feedback>
              </Form.Group>
            )}

            <Form.Group className="mb-3" controlId="userFamilySize">
              <Form.Label>Miembros del hogar (familySize)</Form.Label>
              <Form.Control
                type="number"
                name="familySize"
                value={editing?.familySize || ''}
                onChange={handleFormChange}
                required
                min={1}
                isInvalid={Boolean(fieldErrors.familySize)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.familySize || 'Indica un numero de miembros (minimo 1).'}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="userBirthDate">
              <Form.Label>Fecha de nacimiento</Form.Label>
              <Form.Control
                type="date"
                name="birthDate"
                value={editing?.birthDate || ''}
                onChange={handleFormChange}
                required={Boolean(editing?.id)}
                isInvalid={Boolean(fieldErrors.birthDate)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.birthDate || 'Selecciona la fecha de nacimiento.'}
              </Form.Control.Feedback>
              {!editing?.id && (
                <Form.Text className="text-muted">Opcional al crear el usuario.</Form.Text>
              )}
            </Form.Group>

            <Form.Group controlId="userRole">
              <Form.Label>Rol</Form.Label>
              <Form.Select
                name="roleId"
                value={editing?.roleId || ''}
                onChange={handleFormChange}
                required={!editing?.id}
                disabled={Boolean(editing?.id)}
                isInvalid={Boolean(fieldErrors.roleId)}
              >
                <option value="">Selecciona…</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {fieldErrors.roleId || 'Selecciona un rol.'}
              </Form.Control.Feedback>
              {editing?.id && (
                <Form.Text className="text-muted">El rol no se puede modificar.</Form.Text>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              )}
              {editing?.id ? 'Guardar cambios' : 'Crear usuario'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(userToDeactivate)}
        title="Desactivar usuario"
        message={`¿Seguro que quieres desactivar a "${userToDeactivate?.name}"? Dejara de poder iniciar sesion, pero la cuenta se conserva.`}
        confirmLabel="Desactivar"
        isBusy={isDeactivating}
        onConfirm={handleDeactivate}
        onCancel={() => setUserToDeactivate(null)}
      />
    </div>
  );
}
