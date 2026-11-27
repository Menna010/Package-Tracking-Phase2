const allowedPackageTypes = [
    "DOCUMENT",
    "BOX",
    "ELECTRONICS",
    "CLOTHING",
    "OTHER"
];

const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
};

const validateCreateOrder = (req, res, next) => {

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body."
        });
    }

    const {
        pickup_location,
        dropoff_location,
        receiver_name,
        receiver_phone,
        package_description,
        package_type,
        special_handling,
        delivery_date,
        delivery_time
    } = req.body;

    const errors = [];

    // Required fields
    const requiredFields = {
        pickup_location,
        dropoff_location,
        receiver_name,
        receiver_phone,
        package_type
    };

    for (const [field, value] of Object.entries(requiredFields)) {
        if (typeof value !== "string" || value.trim() === "") {
            errors.push(`${field} is required.`);
        }
    }

    // Optional package description
    if (
        package_description !== undefined &&
        package_description !== null &&
        typeof package_description !== "string"
    ) {
        errors.push("package_description must be a string.");
    }

    // Package type validation
    if (
        typeof package_type === "string" &&
        package_type.trim() !== "" &&
        !allowedPackageTypes.includes(package_type.trim())
    ) {
        errors.push("Invalid package type.");
    }

    // Special handling validation
    if (
        special_handling !== undefined &&
        typeof special_handling !== "boolean"
    ) {
        errors.push("special_handling must be true or false.");
    }

    // Optional delivery date validation
    if (
        delivery_date !== undefined &&
        delivery_date !== null &&
        delivery_date !== "" &&
        !isValidDate(delivery_date)
    ) {
        errors.push("Invalid delivery date. Use YYYY-MM-DD.");
    }

    // Optional delivery time validation
    if (
        delivery_time !== undefined &&
        delivery_time !== null &&
        delivery_time !== "" &&
        (
            typeof delivery_time !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(delivery_time)
        )
    ) {
        errors.push("Invalid delivery time. Use HH:MM or HH:MM:SS.");
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors
        });
    }

    next();
};

module.exports = {
    validateCreateOrder
};
