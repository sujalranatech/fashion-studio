import React, { useState } from "react";
import {
    Container,
    Row,
    Col,
    Card,
    CardBody,
    Badge,
    Table,
    Spinner,
    Button,
} from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import { usePagedCollection, useDebouncedValue, StorePagination, ListSkeleton } from "./storeData";
const Customers = () => {
    document.title = "Customers | Fashion Admin";
    const [search, setSearch] = useState("");
    const query = useDebouncedValue(search);
    const collection = usePagedCollection("/customers", { q: query });
    const { items: users, loading, error, refresh: fetchCustomers, meta } = collection;

    return (
        <div className="page-content">
            <Container fluid>
                <BreadCrumb title="Customers" pageTitle="Store Management" />
                {error && <div className="alert alert-danger" role="alert">{error} <Button color="link" onClick={fetchCustomers}>Try again</Button></div>}
                <Row className="mb-4 align-items-center">
                    <Col sm={6}>
                        <h4 className="card-title mb-0">Customers ({meta.summary?.total || 0})</h4>
                        <p className="text-muted mb-0 small">
                            Customer accounts registered with your store.
                        </p>
                    </Col>
                    <Col sm={6} className="text-sm-end mt-2 mt-sm-0">
                        <Button color="light" size="sm" onClick={fetchCustomers} className="border">
                            <i className="ri-refresh-line me-1"></i> Refresh
                        </Button>
                    </Col>
                </Row>
                <input type="search" className="form-control mb-3" aria-label="Search customers" placeholder="Search by name or email" value={search} onChange={event => setSearch(event.target.value)} />
                <Row>
                    <Col lg={12}>
                        <Card>
                            <CardBody className="p-0">
                                {loading ? (
                                    <ListSkeleton />
                                ) : users.length === 0 ? (
                                    <div className="text-center py-5">
                                        <i className="ri-user-line text-muted" style={{ fontSize: "3rem" }}></i>
                                        <h5 className="mt-3">No Registered Users Found</h5>
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <Table className="align-middle table-nowrap mb-0 table-hover">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Role</th>
                                                    <th>Registered Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {users.map((u) => (
                                                    <tr key={u._id || u.email}>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="avatar-xs rounded-circle bg-soft-primary text-primary d-flex align-items-center justify-content-center fw-bold">
                                                                    {u.name?.charAt(0) || "U"}
                                                                </div>
                                                                <span className="fw-semibold">{u.name}</span>
                                                            </div>
                                                        </td>
                                                        <td>{u.email}</td>
                                                        <td>
                                                            <Badge color={u.role === "ADMIN" ? "danger" : "primary"}>
                                                                {u.role}
                                                            </Badge>
                                                        </td>
                                                        <td className="text-muted small">
                                                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Active"}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                )}
                                <StorePagination collection={collection} />
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};
export default Customers;
