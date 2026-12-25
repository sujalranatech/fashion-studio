import { adminAsset, storefrontHref } from "../../publicPaths";
import React, { useState, useRef, useEffect } from "react";
import {
    Container,
    Row,
    Col,
    Card,
    CardBody,
    CardHeader,
    Button,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Form,
    FormGroup,
    Label,
    Input,
    Badge,
    Table,
    Spinner,
} from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import { usePagedCollection, useDebouncedValue, StorePagination, ListSkeleton, storeRequest } from "./storeData";
import { toast } from "react-toastify";

const API_BASE = "/api";

const CATEGORIES = ["Jackets", "Hoodies", "Pants", "T-Shirts", "Shorts"];

const initialForm = {
    name: "",
    category: "Jackets",
    price: "",
    originalPrice: "",
    image: "",
    description: "",
    sizes: ["M", "L", "XL"],
    inStock: true,
    stockCount: "0",
};

const Products = () => {
    document.title = "Products Management | Fashion Admin";

    const [modal, setModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [stockFilter, setStockFilter] = useState("All");
    const query = useDebouncedValue(searchTerm);
    const collection = usePagedCollection("/products", { q: query, category: categoryFilter, stock: stockFilter });
    const { items: products, setItems: setProducts, loading, error, refresh: fetchProducts, meta } = collection;
    const previewRef = useRef("");
    useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);
    const [stockBusyId, setStockBusyId] = useState(null);

    const fileInputRef = useRef(null);



    const toggleModal = () => {
        setModal(!modal);
        if (modal) {
            setEditingProduct(null);
            setFormData(initialForm);
        }
    };

    const handleOpenAddModal = () => {
        setEditingProduct(null);
        setFormData(initialForm);
        setModal(true);
    };

    const handleEditClick = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name || "",
            category: product.category || "Jackets",
            price: product.price || "",
            originalPrice: product.originalPrice || "",
            image: product.image || "/images/product1.png",
            description: product.description || "",
            sizes: Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ["M", "L", "XL"],
            inStock: product.inStock !== false,
            stockCount: product.stockCount == null ? "" : String(product.stockCount),
        });
        setModal(true);
    };

    const handleToggleStock = async (product) => {
        const targetId = product.id || product._id;
        setStockBusyId(targetId);
        try {
            await storeRequest(`/products/${targetId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inStock: !product.inStock }) });
            toast.success("Availability updated."); fetchProducts();
        } catch (error) { toast.error(error.message); }
        finally { setStockBusyId(null); }
    };

    const handleSizeToggle = (size) => {
        setFormData((prev) => {
            const exists = prev.sizes.includes(size);
            const updated = exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size];
            return { ...prev, sizes: updated };
        });
    };

    const handleImageFileChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) { toast.error("Choose a PNG, JPEG, or WebP image up to 4 MB."); return; }
        const previousImage = formData.image;
        if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        previewRef.current = URL.createObjectURL(file);
        setFormData(previous => ({ ...previous, image: previewRef.current }));
        setUploadingImage(true);
        try {
            const data = new FormData(); data.append("file", file);
            const result = await storeRequest("/upload", { method: "POST", body: data });
            setFormData(previous => ({ ...previous, image: result.url }));
            toast.success("Image uploaded.");
        } catch (error) { setFormData(previous => ({ ...previous, image: previousImage })); toast.error(error.message); }
        finally { setUploadingImage(false); if (previewRef.current) URL.revokeObjectURL(previewRef.current); previewRef.current = ""; }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !Number.isFinite(Number(formData.price)) || Number(formData.price) <= 0 || !formData.description.trim()) {
            toast.error("Please fill in all required text fields.");
            return;
        }
        if (!formData.image) {
            toast.error("Please upload a product photo.");
            return;
        }

        if (!formData.sizes.length) { toast.error("Select at least one size."); return; }
        if (formData.originalPrice && Number(formData.originalPrice) < Number(formData.price)) { toast.error("Original price must be at least the selling price."); return; }
        setSubmitting(true);
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
                stockCount: formData.stockCount === "" ? null : Number(formData.stockCount),
            };

            const isEdit = Boolean(editingProduct);
            const targetId = editingProduct ? (editingProduct.id || editingProduct._id) : "";
            const url = isEdit ? `${API_BASE}/products/${targetId}` : `${API_BASE}/products`;
            const method = isEdit ? "PUT" : "POST";

            const data = await storeRequest(url.replace(API_BASE, ""), {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (data.isOk) {
                toast.success(isEdit ? "Product successfully updated!" : "Product successfully added!");
                toggleModal();
                fetchProducts();
            } else {
                toast.error(data.message || `Failed to ${isEdit ? "update" : "add"} product.`);
            }
        } catch (err) {
            toast.error("Error saving product: " + err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this product? Existing orders will keep their item details.")) {
            return;
        }

        try {
            const data = await storeRequest(`/products/${id}`, {
                method: "DELETE",
            });

            if (data.isOk) {
                toast.success("Product deleted successfully!");
                setProducts((prev) => prev.filter((p) => p.id !== id && p._id !== id));
            } else {
                toast.error(data.message || "Failed to delete product.");
            }
        } catch (err) {
            toast.error("Error deleting product: " + err.message);
        }
    };

    const totalCount = meta.summary?.total || 0;
    const inStockCount = meta.summary?.inStock || 0;
    const outOfStockCount = meta.summary?.outOfStock || 0;
    const uniqueCategories = meta.categories?.length || 0;
    const filteredProducts = products;

    const discountPercent =
        formData.originalPrice && Number(formData.originalPrice) > Number(formData.price)
            ? Math.round(
                  ((Number(formData.originalPrice) - Number(formData.price)) /
                      Number(formData.originalPrice)) *
                      100
              )
            : null;

    return (
        <div className="page-content">
            <Container fluid>
                <BreadCrumb title="Products" pageTitle="Store Management" />
                {error && <div className="alert alert-danger" role="alert">{error} <Button color="link" onClick={fetchProducts}>Try again</Button></div>}
                {meta.summary?.lowStock > 0 && <div className="alert alert-warning" role="status">{meta.summary.lowStock} products have five or fewer units remaining.</div>}
                <div className="text-end mb-3"><Button color="primary" onClick={handleOpenAddModal}>Add Product</Button></div>

                {/* Top KPI Metrics Cards */}
                <Row className="mb-4">
                    <Col sm={6} xl={3}>
                        <Card className="card-animate border mb-3 mb-xl-0">
                            <CardBody className="p-3">
                                <div className="d-flex align-items-center">
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-soft-primary text-primary rounded-circle fs-3">
                                            <i className="ri-t-shirt-2-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Total Catalog</p>
                                        <h4 className="mb-0 fs-20">{totalCount} <span className="fs-12 text-muted fw-normal">Items</span></h4>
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
                                            <i className="ri-checkbox-circle-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">In Stock</p>
                                        <h4 className="mb-0 fs-20 text-success">{inStockCount} <span className="fs-12 text-muted fw-normal">Live</span></h4>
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
                                        <span className="avatar-title bg-soft-danger text-danger rounded-circle fs-3">
                                            <i className="ri-close-circle-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Out of Stock</p>
                                        <h4 className="mb-0 fs-20 text-danger">{outOfStockCount} <span className="fs-12 text-muted fw-normal">Need Restock</span></h4>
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
                                        <span className="avatar-title bg-soft-info text-info rounded-circle fs-3">
                                            <i className="ri-folder-2-line"></i>
                                        </span>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <p className="text-uppercase fw-semibold fs-11 text-muted mb-1">Active Categories</p>
                                        <h4 className="mb-0 fs-20">{uniqueCategories} <span className="fs-12 text-muted fw-normal">Sections</span></h4>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Main Table Card */}
                <Row>
                    <Col lg={12}>
                        <Card className="border shadow-none">
                            <CardHeader className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom border-light bg-white py-3">
                                <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1" style={{ maxWidth: "600px" }}>
                                    <div className="position-relative flex-grow-1" style={{ minWidth: "220px" }}>
                                        <Input
                                            type="text"
                                            aria-label="Search products"
                                            placeholder="Search products"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="form-control ps-4"
                                        />
                                        <i className="ri-search-line position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"></i>
                                    </div>
                                    <Input
                                        type="select"
                                        aria-label="Filter by category"
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        className="form-select w-auto"
                                    >
                                        <option value="All">All Categories</option>
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </Input>
                                    <Input
                                        type="select"
                                        aria-label="Filter by stock"
                                        value={stockFilter}
                                        onChange={(e) => setStockFilter(e.target.value)}
                                        className="form-select w-auto"
                                    >
                                        <option value="All">All Stock Status</option>
                                        <option value="InStock">In Stock Only</option>
                                        <option value="OutOfStock">Out of Stock Only</option>
                                    </Input>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <Button color="light" size="sm" onClick={fetchProducts} className="border" aria-label="Refresh products" title="Refresh products">
                                        <i className="ri-refresh-line"></i>
                                    </Button>
                                </div>
                            </CardHeader>

                            <CardBody className="p-0">
                                {loading ? (
                                    <ListSkeleton />
                                ) : filteredProducts.length === 0 ? (
                                    <div className="text-center py-5"><h5>No Products Found</h5><p>Try adjusting your filters or click "Add Product".</p></div>
                                ) : (
                                    <div className="table-responsive" tabIndex={0} role="region" aria-label="Products">
                                        <Table className="align-middle table-nowrap mb-0 table-hover">
                                            <thead className="table-light">
                                                <tr>
                                                    <th scope="col" style={{ width: "60px" }}>ID</th>
                                                    <th scope="col" style={{ width: "70px" }}>Photo</th>
                                                    <th scope="col">Product Title & Description</th>
                                                    <th scope="col">Category</th>
                                                    <th scope="col">Price</th>
                                                    <th scope="col">Sizes</th>
                                                    <th scope="col" className="text-center">Availability / units</th>
                                                    <th scope="col" className="text-center" style={{ width: "130px" }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredProducts.map((p) => {
                                                    const discount =
                                                        p.originalPrice && p.originalPrice > p.price
                                                            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                                                            : null;

                                                    return (
                                                        <tr key={p.id || p._id}>
                                                            <td className="fw-bold text-muted">#{p.id}</td>
                                                            <td>
                                                                <div className="avatar-sm rounded bg-light p-1 border">
                                                                    <img
                                                                        src={p.image}
                                                                        alt={p.name}
                                                                        className="img-fluid d-block rounded"
                                                                        style={{ height: "45px", width: "45px", objectFit: "cover" }}
                                                                        onError={(e) => {
                                                                            e.currentTarget.onerror = null; e.currentTarget.src = adminAsset("brand/fs-monogram.png");
                                                                        }}
                                                                    />
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <h5 className="fs-14 mb-0 fw-semibold text-dark">{p.name}</h5>
                                                                <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: "260px" }}>
                                                                    {p.description}
                                                                </small>
                                                            </td>
                                                            <td>
                                                                <Badge color="soft-primary" className="text-primary fs-11 px-2 py-1">
                                                                    {p.category}
                                                                </Badge>
                                                            </td>
                                                            <td>
                                                                <span className="fw-bold fs-14">₹{Number(p.price).toLocaleString()}</span>
                                                                {p.originalPrice && p.originalPrice > p.price && (
                                                                    <div className="d-flex align-items-center gap-1 mt-0.5">
                                                                        <small className="text-muted text-decoration-line-through">
                                                                            ₹{Number(p.originalPrice).toLocaleString()}
                                                                        </small>
                                                                        {discount && (
                                                                            <span className="badge bg-soft-danger text-danger fs-10 p-0.5">
                                                                                -{discount}%
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <div className="d-flex flex-wrap gap-1" style={{ maxWidth: "140px" }}>
                                                                    {Array.isArray(p.sizes) && p.sizes.length > 0 ? (
                                                                        p.sizes.map((s) => (
                                                                            <span key={s} className="badge bg-light text-dark border fs-10 py-1 px-1.5">
                                                                                {s}
                                                                            </span>
                                                                        ))
                                                                    ) : (
                                                                        <span className="text-muted fs-11">Standard</span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="text-center">
                                                                <button
                                                                    type="button"
                                                                    disabled={stockBusyId === (p.id || p._id)} onClick={() => handleToggleStock(p)}
                                                                    
                                                                    className={`btn btn-sm ${
                                                                        p.inStock !== false ? "btn-soft-success" : "btn-soft-danger"
                                                                    } rounded-pill px-3 py-1 fs-11 fw-semibold`}
                                                                    title="Click to toggle stock status"
                                                                >
                                                                    {p.inStock !== false ? (
                                                                        <>
                                                                            <i className="ri-check-line me-1"></i> In Stock
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <i className="ri-close-line me-1"></i> Out of Stock
                                                                        </>
                                                                    )}
                                                                </button>
                                                                <small className="d-block text-muted mt-1">{p.stockCount == null ? "Manual availability" : `${p.stockCount} units`}</small>
                                                            </td>
                                                            <td className="text-center">
                                                                <div className="d-flex justify-content-center gap-1.5">
                                                                    <a
                                                                        href={storefrontHref(`products/${p.id}`)}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="btn btn-sm btn-soft-secondary btn-icon"
                                                                        aria-label={`View ${p.name} in storefront`} title="View in storefront"
                                                                    >
                                                                        <i className="ri-external-link-line"></i>
                                                                    </a>
                                                                    <Button
                                                                        color="primary"
                                                                        size="sm"
                                                                        className="btn-icon"
                                                                        aria-label={`Edit ${p.name}`} title="Edit product"
                                                                        onClick={() => handleEditClick(p)}
                                                                    >
                                                                        <i className="ri-pencil-line"></i>
                                                                    </Button>
                                                                    <Button
                                                                        color="danger"
                                                                        size="sm"
                                                                        className="btn-icon"
                                                                        aria-label={`Delete ${p.name}`} title="Delete product"
                                                                        onClick={() => handleDelete(p.id || p._id)}
                                                                    >
                                                                        <i className="ri-delete-bin-line"></i>
                                                                    </Button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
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

            {/* Modal for Adding / Editing Product */}
            <Modal isOpen={modal} toggle={toggleModal} size="lg" centered scrollable>
                <ModalHeader toggle={toggleModal} className="border-bottom pb-3">
                    {editingProduct ? (
                        <div className="d-flex align-items-center gap-2">
                            <span className="avatar-xs d-inline-block">
                                <span className="avatar-title bg-soft-primary text-primary rounded-circle fs-14">
                                    <i className="ri-pencil-line"></i>
                                </span>
                            </span>
                            <span className="fs-16 fw-bold">Edit Product: {editingProduct.name}</span>
                        </div>
                    ) : (
                        <div className="d-flex align-items-center gap-2">
                            <span className="avatar-xs d-inline-block">
                                <span className="avatar-title bg-soft-success text-success rounded-circle fs-14">
                                    <i className="ri-add-line"></i>
                                </span>
                            </span>
                            <span className="fs-16 fw-bold">Add New Product to Catalog</span>
                        </div>
                    )}
                </ModalHeader>
                <Form onSubmit={handleSubmit}>
                    <ModalBody className="p-4">
                            <FormGroup>
                                <Label htmlFor="product-stock">Stock quantity</Label>
                                <Input id="product-stock" type="number" min="0" max="1000000" step="1" value={formData.stockCount} onChange={event => setFormData(previous => ({ ...previous, stockCount: event.target.value }))} placeholder="Leave blank for manual availability" />
                                <small className="text-muted">Zero units makes the product unavailable. Leave blank only when quantities are managed separately.</small>
                            </FormGroup>
                        
                        <Row>
                            <Col md={8}>
                                <FormGroup>
                                    <Label className="fw-semibold text-dark">Product Name *</Label>
                                    <Input
                                        type="text"
                                        required
                                        placeholder="e.g. Suede Harrington Jacket"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="form-control"
                                    />
                                </FormGroup>
                            </Col>
                            <Col md={4}>
                                <FormGroup>
                                    <Label className="fw-semibold text-dark">Category *</Label>
                                    <Input
                                        type="select"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="form-select"
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </Input>
                                </FormGroup>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <FormGroup>
                                    <Label className="fw-semibold text-dark">Selling Price (₹) *</Label>
                                    <Input
                                        type="number"
                                        required
                                        min="1"
                                        placeholder="e.g. 4500"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="form-control"
                                    />
                                </FormGroup>
                            </Col>
                            <Col md={6}>
                                <FormGroup>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <Label className="fw-semibold text-dark mb-0">Original MRP (₹)</Label>
                                        {discountPercent && (
                                            <span className="badge bg-soft-success text-success fs-11">
                                                {discountPercent}% Discount
                                            </span>
                                        )}
                                    </div>
                                    <Input
                                        type="number"
                                        min="1"
                                        placeholder="e.g. 5999 (Optional for showing discount)"
                                        value={formData.originalPrice}
                                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                                        className="form-control mt-1"
                                    />
                                </FormGroup>
                            </Col>
                        </Row>

                        <FormGroup>
                            <Label className="fw-semibold text-dark d-block">Product Photo *</Label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleImageFileChange}
                            />

                            {formData.image ? (
                                <div className="d-flex align-items-center gap-3 p-3 border rounded bg-light">
                                    <div
                                        style={{
                                            width: "70px",
                                            height: "70px",
                                            borderRadius: "8px",
                                            overflow: "hidden",
                                            border: "1px solid #dee2e6",
                                            backgroundColor: "#fff",
                                            flexShrink: 0,
                                        }}
                                    >
                                        <img
                                            src={
                                                formData.image
                                            }
                                            alt="Product preview"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </div>
                                    <div className="flex-grow-1">
                                        <p className="mb-1 fw-semibold text-dark fs-13">
                                            {uploadingImage ? "Uploading new photo..." : "Garment Photo Attached"}
                                        </p>
                                        <small className="text-muted d-block mb-2 fs-12">
                                            Select another photo or remove current image.
                                        </small>
                                        <div className="d-flex gap-2">
                                            <Button
                                                type="button"
                                                color="primary"
                                                size="sm"
                                                disabled={uploadingImage}
                                                onClick={() => fileInputRef.current?.click()}
                                                className="d-inline-flex align-items-center gap-1"
                                            >
                                                {uploadingImage ? (
                                                    <>
                                                        <Spinner size="sm" className="me-1" /> Uploading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="ri-upload-2-line"></i> Change Photo
                                                    </>
                                                )}
                                            </Button>
                                            <Button
                                                type="button"
                                                color="light"
                                                size="sm"
                                                disabled={uploadingImage}
                                                onClick={() => setFormData({ ...formData, image: "" })}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    style={{
                                        border: "2px dashed #405189",
                                        borderRadius: "10px",
                                        padding: "24px 16px",
                                        textAlign: "center",
                                        backgroundColor: "rgba(64, 81, 137, 0.04)",
                                        cursor: "pointer",
                                        transition: "all 0.2s ease",
                                    }}
                                >
                                    <div className="avatar-sm mx-auto mb-2">
                                        <div className="avatar-title bg-soft-primary text-primary rounded-circle fs-20">
                                            <i className="ri-upload-cloud-2-line"></i>
                                        </div>
                                    </div>
                                    <h6 className="fs-14 mb-1 text-dark fw-bold">Upload Product Photo</h6>
                                    <p className="text-muted mb-2 fs-12">Click here to browse an image from your computer</p>
                                    <Button
                                        type="button"
                                        color="primary"
                                        size="sm"
                                        disabled={uploadingImage}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            fileInputRef.current?.click();
                                        }}
                                        className="d-inline-flex align-items-center gap-1"
                                    >
                                        <i className="ri-image-add-line"></i> Choose File
                                    </Button>
                                    <div className="mt-2 text-muted fs-11">Supports PNG, JPG, JPEG, WEBP</div>
                                </div>
                            )}
                        </FormGroup>

                        <FormGroup>
                            <Label className="fw-semibold text-dark">Product Description *</Label>
                            <Input
                                type="textarea"
                                rows="3"
                                required
                                placeholder="Describe the fabric, cut, silhouette and fit..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </FormGroup>

                        <Row className="align-items-center">
                            <Col md={8}>
                                <Label className="fw-semibold text-dark d-block">Available Sizes</Label>
                                <div className="d-flex gap-2">
                                    {["S", "M", "L", "XL", "XXL"].map((size) => (
                                        <Button
                                            key={size}
                                            type="button"
                                            size="sm"
                                            color={formData.sizes.includes(size) ? "primary" : "light"}
                                            onClick={() => handleSizeToggle(size)}
                                            className="px-3"
                                        >
                                            {size}
                                        </Button>
                                    ))}
                                </div>
                            </Col>
                            <Col md={4} className="mt-3 mt-md-0">
                                <FormGroup check className="mt-3">
                                    <Label check className="fw-bold">
                                        <Input
                                            type="checkbox"
                                            checked={formData.inStock}
                                            onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                                        />{" "}
                                        Mark as In Stock
                                    </Label>
                                </FormGroup>
                            </Col>
                        </Row>
                    </ModalBody>
                    <ModalFooter className="border-top pt-3">
                        <Button color="light" type="button" onClick={toggleModal} disabled={submitting || uploadingImage}>
                            Cancel
                        </Button>
                        <Button color="primary" type="submit" disabled={submitting || uploadingImage}>
                            {submitting ? "Saving..." : (editingProduct ? "Update Product" : "Save Product")}
                        </Button>
                    </ModalFooter>
                </Form>
            </Modal>
        </div>
    );
};

export default Products;
