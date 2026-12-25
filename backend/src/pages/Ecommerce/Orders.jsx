import React, { useState } from "react";
import {
    Container,
    Row,
    Col,
    Card,
    CardBody,
    CardHeader,
    Badge,
    Table,
    Spinner,
    Button,
    Input,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
} from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import { usePagedCollection, useDebouncedValue, StorePagination, ListSkeleton, storeRequest } from "./storeData";
import { toast } from "react-toastify";

const transitions = { PENDING: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED"], DELIVERED: [], CANCELLED: [] };

const Orders = () => {
    document.title = "Orders Management | Fashion Admin";

    const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get("q") || "");
    const [statusFilter, setStatusFilter] = useState("All");
    const query = useDebouncedValue(searchTerm);
    const collection = usePagedCollection("/orders", { q: query, status: statusFilter });
    const { items: orders, setItems: setOrders, loading, error, refresh: fetchOrders, meta } = collection;
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modal, setModal] = useState(false);
    const [updatingStatusId, setUpdatingStatusId] = useState(null);



    const toggleModal = () => {
        setModal(!modal);
        if (modal) setSelectedOrder(null);
    };

    const handleViewOrder = (order) => {
        setSelectedOrder(order);
        setModal(true);
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        const order = orders.find(order => order.orderId === orderId);
        if (!order || updatingStatusId) return;
        if (newStatus === "CANCELLED" && !window.confirm("Cancel this order and return reserved units to stock? Paid orders need a refund arranged separately.")) return;
        setUpdatingStatusId(orderId);
        try {
            const result = await storeRequest(`/orders/${encodeURIComponent(orderId)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus, expectedStatus: order.status }) });
            setOrders(previous => previous.map(item => item.orderId === orderId ? result.data : item));
            if (selectedOrder?.orderId === orderId) setSelectedOrder(result.data);
            toast.success(result.message || "Order status saved.");
            fetchOrders();
        } catch (error) { toast.error(error.message); fetchOrders(); }
        finally { setUpdatingStatusId(null); }
    };

    const reconcilePayments = async () => {
        try { const result = await storeRequest("/maintenance/reconcile-payments", { method: "POST" }); toast.success(`${result.data.confirmed} payments confirmed; ${result.data.cancelled} expired orders cancelled; ${result.data.deferred} deferred.`); fetchOrders(); }
        catch (error) { toast.error(error.message); }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "DELIVERED":
                return <Badge color="success" className="px-2.5 py-1">Delivered</Badge>;
            case "SHIPPED":
                return <Badge color="info" className="px-2.5 py-1">Shipped</Badge>;
            case "CONFIRMED":
                return <Badge color="primary" className="px-2.5 py-1">Confirmed</Badge>;
            case "CANCELLED":
                return <Badge color="danger" className="px-2.5 py-1">Cancelled</Badge>;
            default:
                return <Badge color="warning" className="px-2.5 py-1">Processing</Badge>;
        }
    };

    const totalOrdersCount = meta.summary?.total || 0;
    const totalRevenue = meta.summary?.revenue || 0;
    const paidOrdersCount = meta.summary?.paid || 0;
    const averageOrderValue = paidOrdersCount ? Math.round(totalRevenue / paidOrdersCount) : 0;
    const filteredOrders = orders;

    return (
        <div className="page-content">
            <Container fluid>
                <BreadCrumb title="Orders" pageTitle="Store Management" />
                {error && <div className="alert alert-danger" role="alert">{error} <Button color="link" onClick={fetchOrders}>Try again</Button></div>}

                {/* KPI Metrics Cards */}
                <Row className="mb-4">
                    <Col sm={6} xl={3}>
                        <Card className="card-animate border mb-3 mb-xl-0">
                            <CardBody className="p-3">
                                <div className="d-flex align-items-center">
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-soft-primary text-primary rounded-circle fs-3">
                                            <i className="ri-shopping-cart-2-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Total Orders</p>
                                        <h4 className="mb-0 fs-20">{totalOrdersCount} <span className="fs-12 text-muted fw-normal">Transactions</span></h4>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>

                    <Col sm={6} xl={3}>
                        <Card className="card-animate border mb-3 mb-xl-0">
                            <CardBody className="p-3">
                                <div className="d-flex align-items-center">
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-soft-success text-success rounded-circle fs-3">
                                            <i className="ri-money-dollar-circle-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Paid Revenue</p>
                                        <h4 className="mb-0 fs-20 text-success">₹{totalRevenue.toLocaleString()}</h4>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>

                    <Col sm={6} xl={3}>
                        <Card className="card-animate border mb-3 mb-xl-0">
                            <CardBody className="p-3">
                                <div className="d-flex align-items-center">
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-soft-info text-info rounded-circle fs-3">
                                            <i className="ri-secure-payment-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Paid Orders</p>
                                        <h4 className="mb-0 fs-20 text-info">{paidOrdersCount} <span className="fs-12 text-muted fw-normal">Cleared</span></h4>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>

                    <Col sm={6} xl={3}>
                        <Card className="card-animate border">
                            <CardBody className="p-3">
                                <div className="d-flex align-items-center">
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-soft-warning text-warning rounded-circle fs-3">
                                            <i className="ri-bar-chart-2-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Avg. Paid Order</p>
                                        <h4 className="mb-0 fs-20">₹{averageOrderValue.toLocaleString()}</h4>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Orders Table Card */}
                <Row>
                    <Col lg={12}>
                        <Card className="border shadow-none">
                            <CardHeader className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom border-light bg-white py-3">
                                <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1" style={{ maxWidth: "600px" }}>
                                    <div className="position-relative flex-grow-1" style={{ minWidth: "220px" }}>
                                        <Input
                                            type="text"
                                            aria-label="Search orders"
                                            placeholder="Search orders"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="form-control ps-4"
                                        />
                                        <i className="ri-search-line position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"></i>
                                    </div>
                                    <Input
                                        type="select"
                                        aria-label="Filter by order status"
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="form-select w-auto"
                                    >
                                        <option value="All">All Order Statuses</option>
                                        <option value="PENDING">Pending payment</option>
                                        <option value="CONFIRMED">Confirmed</option>
                                        <option value="SHIPPED">Shipped</option>
                                        <option value="DELIVERED">Delivered</option>
                                        <option value="CANCELLED">Cancelled</option>
                                    </Input>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <Button color="light" size="sm" onClick={reconcilePayments}>Reconcile payments</Button>
                                    <Button color="light" size="sm" onClick={fetchOrders} className="border" title="Refresh Orders">
                                        <i className="ri-refresh-line me-1"></i> Refresh
                                    </Button>
                                </div>
                            </CardHeader>

                            <CardBody className="p-0">
                                {loading ? (
                                    <ListSkeleton />
                                ) : filteredOrders.length === 0 ? (
                                    <div className="text-center py-5"><h5>No Orders Found</h5><p>Orders placed via the store checkout will immediately appear here.</p></div>
                                ) : (
                                    <div className="table-responsive" tabIndex={0} role="region" aria-label="Orders">
                                        <Table className="align-middle table-nowrap mb-0 table-hover">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Order ID</th>
                                                    <th>Customer Info</th>
                                                    <th>Items Ordered</th>
                                                    <th>Destination</th>
                                                    <th>Payment</th>
                                                    <th>Total Amount</th>
                                                    <th>Order Status</th>
                                                    <th>Placed On</th>
                                                    <th className="text-center">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredOrders.map((o) => (
                                                    <tr key={o.orderId || o._id}>
                                                        <td className="fw-bold text-primary">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleViewOrder(o)}
                                                                className="btn btn-link p-0 text-primary text-decoration-underline"
                                                                style={{ cursor: "pointer" }}
                                                            >
                                                                {o.orderId}
                                                            </button>
                                                        </td>
                                                        <td>
                                                            <div className="fw-semibold text-dark">
                                                                {o.customer?.firstName} {o.customer?.lastName}
                                                            </div>
                                                            <small className="text-muted d-block">{o.customer?.phone}</small>
                                                        </td>
                                                        <td>
                                                            <span className="fw-medium badge bg-light text-dark border">
                                                                {o.items?.length || 0} item{o.items?.length === 1 ? "" : "s"}
                                                            </span>
                                                            <br />
                                                            <small className="text-muted text-truncate d-inline-block mt-0.5" style={{ maxWidth: "180px" }}>
                                                                {o.items?.map((i) => i.name).join(", ")}
                                                            </small>
                                                        </td>
                                                        <td>
                                                            <span className="fw-medium">{o.shippingAddress?.city}</span>
                                                            <small className="text-muted d-block">{o.shippingAddress?.state}</small>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex flex-column align-items-start gap-1">
                                                                <span className="badge bg-light text-dark border">
                                                                    {o.paymentMethod || "Stripe"}
                                                                </span>
                                                                {o.paymentStatus === "PAID" ? (
                                                                    <Badge color="soft-success" className="text-success fs-10">
                                                                        ✓ PAID
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge color="soft-warning" className="text-warning fs-10">
                                                                        Pending
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="fw-bold fs-14">
                                                            ₹{Number(o.grandTotal).toLocaleString()}
                                                        </td>
                                                        <td>
                                                            {/* Quick status dropdown */}
                                                            <Input
                                                                type="select"
                                                                bsSize="sm"
                                                                value={o.status || "CONFIRMED"}
                                                                aria-label={`Status for order ${o.orderId || o._id}`}
                                                                disabled={Boolean(updatingStatusId)}
                                                                onChange={(e) => handleUpdateStatus(o.orderId || o._id, e.target.value)}
                                                                className="form-select-sm w-auto fw-semibold border"
                                                            >
                                                                <option value={o.status}>{o.status}</option>
                                                                {(transitions[o.status] || []).filter(status => !(status === "CONFIRMED" && o.paymentMethod?.startsWith("Stripe") && o.paymentStatus !== "PAID")).map(status => <option key={status} value={status}>{status}</option>)}
                                                            </Input>
                                                        </td>
                                                        <td className="text-muted small">
                                                            {new Date(o.createdAt).toLocaleDateString()}
                                                        </td>
                                                        <td className="text-center">
                                                            <Button
                                                                color="primary"
                                                                size="sm"
                                                                outline
                                                                onClick={() => handleViewOrder(o)}
                                                                title="View Full Order Details"
                                                            >
                                                                <i className="ri-eye-line me-1"></i> Details
                                                            </Button>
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

            {/* Order Details Modal */}
            <Modal isOpen={modal} toggle={toggleModal} size="lg" centered>
                {selectedOrder && (
                    <>
                        <ModalHeader toggle={toggleModal} className="border-bottom">
                            <div className="d-flex align-items-center gap-2">
                                <span className="avatar-xs d-inline-block">
                                    <span className="avatar-title bg-soft-primary text-primary rounded-circle fs-14">
                                        <i className="ri-receipt-line"></i>
                                    </span>
                                </span>
                                <span className="fs-16 fw-bold">Order Details: {selectedOrder.orderId}</span>
                                <span className="ms-2">{getStatusBadge(selectedOrder.status)}</span>
                            </div>
                        </ModalHeader>
                        <ModalBody className="p-4">
                            {/* Customer & Delivery row */}
                            <Row className="mb-4">
                                <Col md={6}>
                                    <div className="p-3 border rounded bg-light">
                                        <h6 className="fw-bold mb-2 text-dark">
                                            <i className="ri-user-line me-1 text-primary"></i> Customer Information
                                        </h6>
                                        <p className="mb-1 fw-semibold text-dark">
                                            {selectedOrder.customer?.firstName} {selectedOrder.customer?.lastName}
                                        </p>
                                        <p className="mb-1 text-muted small">
                                            <i className="ri-mail-line me-1"></i> {selectedOrder.customer?.email}
                                        </p>
                                        <p className="mb-0 text-muted small">
                                            <i className="ri-phone-line me-1"></i> {selectedOrder.customer?.phone}
                                        </p>
                                    </div>
                                </Col>
                                <Col md={6} className="mt-3 mt-md-0">
                                    <div className="p-3 border rounded bg-light">
                                        <h6 className="fw-bold mb-2 text-dark">
                                            <i className="ri-map-pin-line me-1 text-primary"></i> Delivery Address
                                        </h6>
                                        <p className="mb-1 text-dark small">
                                            {selectedOrder.shippingAddress?.address}
                                        </p>
                                        <p className="mb-0 text-muted small">
                                            {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pinCode}
                                        </p>
                                    </div>
                                </Col>
                            </Row>

                            {/* Items table */}
                            <h6 className="fw-bold mb-3 text-dark">Items Ordered ({selectedOrder.items?.length || 0})</h6>
                            <div className="table-responsive border rounded mb-4">
                                <Table className="align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Item</th>
                                            <th>Details</th>
                                            <th className="text-center">Qty</th>
                                            <th className="text-end">Price</th>
                                            <th className="text-end">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedOrder.items?.map((item, idx) => (
                                            <tr key={idx}>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="rounded border"
                                                            style={{ width: "40px", height: "40px", objectFit: "cover" }}
                                                            onError={(e) => {
                                                                e.target.src = "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=100";
                                                            }}
                                                        />
                                                        <span className="fw-semibold text-dark">{item.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge bg-light text-dark border me-1">Size: {item.size}</span>
                                                    {item.color && (
                                                        <span className="badge bg-light text-dark border">Colour: {item.color}</span>
                                                    )}
                                                </td>
                                                <td className="text-center">{item.quantity}</td>
                                                <td className="text-end">₹{Number(item.price).toLocaleString()}</td>
                                                <td className="text-end fw-bold">₹{(Number(item.price) * item.quantity).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>

                            {/* Summary & Payment row */}
                            <Row>
                                <Col md={6}>
                                    <div className="p-3 border rounded bg-light h-100">
                                        <h6 className="fw-bold mb-2 text-dark">Payment Details</h6>
                                        <p className="mb-1 text-muted small">
                                            Gateway: <strong className="text-dark">{selectedOrder.paymentMethod || "Stripe"}</strong>
                                        </p>
                                        <p className="mb-1 text-muted small">
                                            Status: <Badge color="success">{selectedOrder.paymentStatus || "Unknown"}</Badge>
                                        </p>
                                        {selectedOrder.stripePaymentIntentId && (
                                            <p className="mb-0 text-muted small">
                                                Transaction Ref: <code className="text-dark">{selectedOrder.stripePaymentIntentId}</code>
                                            </p>
                                        )}
                                    </div>
                                </Col>
                                <Col md={6} className="mt-3 mt-md-0">
                                    <div className="p-3 border rounded bg-light">
                                        <div className="d-flex justify-content-between mb-1 small">
                                            <span className="text-muted">Subtotal:</span>
                                            <span>₹{(Number(selectedOrder.subtotal) || Number(selectedOrder.grandTotal)).toLocaleString()}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-1 small">
                                            <span className="text-muted">Estimated tax:</span>
                                            <span>₹{Number(selectedOrder.taxes || 0).toLocaleString()}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2 small">
                                            <span className="text-muted">Delivery:</span>
                                            <span>{Number(selectedOrder.shippingFee || 0) === 0 ? "FREE" : `₹${Number(selectedOrder.shippingFee).toLocaleString()}`}</span>
                                        </div>
                                        <div className="d-flex justify-content-between border-top pt-2">
                                            <span className="fw-bold text-dark fs-15">Grand Total:</span>
                                            <span className="fw-bold text-primary fs-15">₹{Number(selectedOrder.grandTotal).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                            <section className="mt-4 border-top pt-3" aria-label="Order status history">
                                <h3 className="fs-16">Status history</h3>
                                {selectedOrder.statusHistory?.length ? <ol className="ps-3 mb-0">{selectedOrder.statusHistory.map((event, index) => <li className="mb-2 small" key={event._id || index}><strong>{event.from ? `${event.from} → ` : ""}{event.to}</strong><br /><span className="text-muted">{event.actorName} · {new Date(event.at).toLocaleString()}</span></li>)}</ol> : <p className="text-muted small">History will be recorded for future changes.</p>}
                                {selectedOrder.status === "CANCELLED" && selectedOrder.paymentStatus === "PAID" && <p className="text-danger small mt-3">This cancelled order was paid. Arrange and confirm the refund in Stripe.</p>}
                            </section>
                        </ModalBody>
                        <ModalFooter className="border-top d-flex justify-content-between">
                            <div className="d-flex flex-wrap align-items-center gap-2">
                                {(transitions[selectedOrder.status] || []).filter(status => !(status === "CONFIRMED" && selectedOrder.paymentMethod?.startsWith("Stripe") && selectedOrder.paymentStatus !== "PAID")).map(status => <Button key={status} size="sm" color={status === "CANCELLED" ? "danger" : "primary"} disabled={Boolean(updatingStatusId)} onClick={() => handleUpdateStatus(selectedOrder.orderId, status)}>{status}</Button>)}
                            </div>
                            <Button color="light" onClick={toggleModal}>
                                Close
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </Modal>
        </div>
    );
};

export default Orders;
