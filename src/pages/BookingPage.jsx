
import { AlertCircle, CheckCircle2, TicketPlus } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRoutes, selectRoute } from "../store/routeSlice.js";
import { apiRequest } from "../services/api.js";

function formatMoney(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
  }).format(Number(value || 0));
}

function BookingPage({ user, token }) {
  const dispatch = useDispatch();

  const {
    items,
    status,
    error: routeError,
    selectedRouteId
  } = useSelector((state) => state.routes);

  const [seats, setSeats] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);

  const [seatId, setSeatId] = useState("");
  const [discountId, setDiscountId] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");

  const [loadingSeats, setLoadingSeats] = useState(false);
  const [loadingReferences, setLoadingReferences] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [seatError, setSeatError] = useState("");
  const [referenceError, setReferenceError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [seatRefresh, setSeatRefresh] = useState(0);
  const [loadedTripId, setLoadedTripId] = useState(null);

  const submitLock = useRef(false);

  const selectedRoute = items.find(
    (route) => String(route.id) === String(selectedRouteId)
  );

  const tripId = selectedRoute?.id;

  const selectedSeat =
    String(loadedTripId) === String(tripId)
      ? seats.find(
          (seat) => String(seat.seat_id) === String(seatId)
        )
      : undefined;

  const selectedDiscount = discounts.find(
    (discount) =>
      String(discount.discount_id) === String(discountId)
  );

  const selectedPaymentMethod = paymentMethods.find(
    (method) =>
      String(method.payment_method_id) ===
      String(paymentMethodId)
  );

  const baseFare = Number(selectedSeat?.price || 0);

  const discountPercent = Number(
    selectedDiscount?.discount_percent || 0
  );

  const discountAmount = baseFare * (discountPercent / 100);

  const estimatedTotal = Math.max(
    0,
    baseFare - discountAmount
  );

  // Load actual trips from the backend.
  useEffect(() => {
    dispatch(fetchRoutes());
  }, [dispatch]);

  // Select the first trip if no valid trip is selected.
  useEffect(() => {
    if (
      items.length > 0 &&
      !items.some(
        (route) =>
          String(route.id) === String(selectedRouteId)
      )
    ) {
      dispatch(selectRoute(items[0].id));
    }
  }, [items, selectedRouteId, dispatch]);

  // Load fare discounts and payment methods.
  useEffect(() => {
    let active = true;

    async function loadReferences() {
      setLoadingReferences(true);
      setReferenceError("");

      try {
        const [discountData, paymentData] =
          await Promise.all([
            apiRequest("/reference/discounts", {
              token
            }),
            apiRequest("/reference/payment-methods", {
              token
            })
          ]);

        if (!active) return;

        if (
          !Array.isArray(discountData) ||
          !Array.isArray(paymentData)
        ) {
          throw new Error("Invalid reference data.");
        }

        setDiscounts(discountData);
        setPaymentMethods(paymentData);

        const noDiscount = discountData.find(
          (discount) =>
            Number(discount.discount_percent) === 0
        );

        const cashMethod = paymentData.find(
          (method) =>
            method.method_name?.toLowerCase() === "cash"
        );

        setDiscountId(
          String(
            noDiscount?.discount_id ??
            discountData[0]?.discount_id ??
            ""
          )
        );

        setPaymentMethodId(
          String(
            cashMethod?.payment_method_id ??
            paymentData[0]?.payment_method_id ??
            ""
          )
        );
      } catch (err) {
        if (active) {
          setReferenceError(
            err.message || "Unable to load booking options."
          );
        }
      } finally {
        if (active) {
          setLoadingReferences(false);
        }
      }
    }

    loadReferences();

    return () => {
      active = false;
    };
  }, [token]);

  // Load actual seat availability whenever the trip changes.
  useEffect(() => {
    let active = true;

    setSeats([]);
    setSeatId("");
    setLoadedTripId(null);
    setSeatError("");

    if (!tripId) {
      setLoadingSeats(false);
      return;
    }

    async function loadSeats() {
      setLoadingSeats(true);

      try {
        const data = await apiRequest(
          `/trips/${tripId}/seats`,
          { token }
        );

        if (!active) return;

        if (!Array.isArray(data)) {
          throw new Error("Invalid seat availability data.");
        }

        setSeats(data);
        setLoadedTripId(tripId);
      } catch (err) {
        if (active) {
          setSeatError(
            err.message || "Unable to load available seats."
          );
        }
      } finally {
        if (active) {
          setLoadingSeats(false);
        }
      }
    }

    loadSeats();

    return () => {
      active = false;
    };
  }, [tripId, token, seatRefresh]);

  const availableSeats = seats.filter(
    (seat) => seat.is_available
  ).length;

  const tripStatus = String(
    selectedRoute?.status || ""
  ).toLowerCase();

  const tripBookable = ["on time", "boarding"].includes(
    tripStatus
  );

  // Submit a real booking to the NestJS backend.
  async function handleSubmit(event) {
    event.preventDefault();

    if (submitLock.current) return;

    setError("");
    setSuccess("");

    if (!user?.user_id || !token) {
      setError("Please sign in before making a booking.");
      return;
    }

    if (!selectedRoute) {
      setError("Please select a trip.");
      return;
    }

    if (!tripBookable) {
      setError("This trip is not currently open for booking.");
      return;
    }

    if (
      loadingSeats ||
      !selectedSeat ||
      !selectedSeat.is_available
    ) {
      setError("Please select an available seat.");
      return;
    }

    if (!selectedDiscount) {
      setError("Please select a fare discount.");
      return;
    }

    if (!selectedPaymentMethod) {
      setError("Please select a payment method.");
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      const booking = await apiRequest("/bookings", {
        method: "POST",
        token,
        body: JSON.stringify({
          user_id: Number(user.user_id),
          trip_id: Number(tripId),
          seat_id: Number(seatId),
          discount_id: Number(discountId),
          payment_method_id: Number(paymentMethodId)
        })
      });

      const bookingNumber = booking?.booking_id;

      setSuccess(
        bookingNumber
          ? `Booking #${bookingNumber} created successfully. Awaiting payment confirmation.`
          : "Booking created successfully. Awaiting payment confirmation."
      );

      setSeatId("");

      // Reload seats and trip availability after booking.
      setSeatRefresh((value) => value + 1);
      dispatch(fetchRoutes());
    } catch (err) {
      setError(
        err.message || "Unable to complete your booking."
      );

      // Refresh seats in case another passenger reserved one.
      setSeatRefresh((value) => value + 1);
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-layout">
      <form
        className="booking-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Online Reservation</p>
            <h2>Reserve a trip</h2>
          </div>

          <TicketPlus size={28} aria-hidden="true" />
        </div>

        {success && (
          <p className="success-message" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            {success}
          </p>
        )}

        {(error || routeError || referenceError || seatError) && (
          <p className="error-message" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            {error || routeError || referenceError || seatError}
          </p>
        )}

        <label>
          Passenger name
          <input
            value={user?.full_name || ""}
            readOnly
          />
        </label>

        <label>
          Mobile number
          <input
            value={user?.mobile_number || ""}
            placeholder="No mobile number registered"
            readOnly
          />
        </label>

        <label>
          Trip
          <select
            value={selectedRouteId ?? ""}
            disabled={status === "loading" || submitting}
            onChange={(event) => {
              setSuccess("");
              setError("");
              setSeatId("");

              dispatch(
                selectRoute(Number(event.target.value))
              );
            }}
          >
            <option value="" disabled>
              Select a trip
            </option>

            {items.map((route) => (
              <option key={route.id} value={route.id}>
                Trip #{route.id}: {route.origin} to{" "}
                {route.destination}
              </option>
            ))}
          </select>
        </label>

        <label>
          Select seat

          <select
            value={seatId}
            disabled={
              loadingSeats ||
              submitting ||
              !selectedRoute ||
              !tripBookable ||
              String(loadedTripId) !== String(tripId)
            }
            onChange={(event) => {
              setSeatId(event.target.value);
              setError("");
              setSuccess("");
            }}
          >
            <option value="">
              {loadingSeats
                ? "Loading seats..."
                : "Choose your seat"}
            </option>

            {seats.map((seat) => (
              <option
                key={seat.seat_id}
                value={seat.seat_id}
                disabled={!seat.is_available}
              >
                {seat.seat_number} - {seat.seat_type} -{" "}
                {formatMoney(seat.price)}
                {!seat.is_available ? " (Unavailable)" : ""}
              </option>
            ))}
          </select>
        </label>

        {!loadingSeats && selectedRoute && !seatError && (
          <p className="notice">
            {availableSeats} of {seats.length} seats available.
          </p>
        )}

        {selectedRoute && !tripBookable && (
          <p className="notice">
            This trip is not currently open for booking.
          </p>
        )}

        <label>
          Fare discount

          <select
            value={discountId}
            disabled={loadingReferences || submitting}
            onChange={(event) =>
              setDiscountId(event.target.value)
            }
          >
            <option value="">Select a discount</option>

            {discounts.map((discount) => (
              <option
                key={discount.discount_id}
                value={discount.discount_id}
              >
                {discount.discount_name} (
                {discount.discount_percent}%)
              </option>
            ))}
          </select>
        </label>

        <label>
          Payment method

          <select
            value={paymentMethodId}
            disabled={loadingReferences || submitting}
            onChange={(event) =>
              setPaymentMethodId(event.target.value)
            }
          >
            <option value="">
              Select a payment method
            </option>

            {paymentMethods.map((method) => (
              <option
                key={method.payment_method_id}
                value={method.payment_method_id}
              >
                {method.method_name}
              </option>
            ))}
          </select>
        </label>

        <p className="notice">
          Payment must be confirmed before your booking
          becomes a confirmed ticket.
        </p>

        <button
          className="primary-button"
          type="submit"
          disabled={
            submitting ||
            loadingSeats ||
            loadingReferences ||
            status !== "succeeded" ||
            Boolean(referenceError || seatError) ||
            !tripBookable ||
            !selectedSeat?.is_available ||
            !selectedDiscount ||
            !selectedPaymentMethod
          }
        >
          <TicketPlus size={18} aria-hidden="true" />

          {submitting
            ? "Creating booking..."
            : "Confirm reservation"}
        </button>
      </form>

      <aside className="fare-panel">
        <p className="eyebrow">Trip Summary</p>

        {selectedRoute ? (
          <>
            <h2>{selectedRoute.destination}</h2>

            <dl>
              <div>
                <dt>Trip number</dt>
                <dd>#{selectedRoute.id}</dd>
              </div>

              <div>
                <dt>Origin</dt>
                <dd>{selectedRoute.origin}</dd>
              </div>

              <div>
                <dt>Operator</dt>
                <dd>{selectedRoute.operator}</dd>
              </div>

              <div>
                <dt>Vehicle</dt>
                <dd>{selectedRoute.vehicle}</dd>
              </div>

              <div>
                <dt>Departure</dt>
                <dd>{selectedRoute.departure}</dd>
              </div>

              <div>
                <dt>Arrival</dt>
                <dd>{selectedRoute.arrival}</dd>
              </div>

              <div>
                <dt>Selected seat</dt>
                <dd>
                  {selectedSeat?.seat_number || "Not selected"}
                </dd>
              </div>

              <div>
                <dt>Seat type</dt>
                <dd>{selectedSeat?.seat_type || "—"}</dd>
              </div>

              <div>
                <dt>Base fare</dt>
                <dd>{formatMoney(baseFare)}</dd>
              </div>

              <div>
                <dt>Discount ({discountPercent}%)</dt>
                <dd>{formatMoney(discountAmount)}</dd>
              </div>

              <div>
                <dt>Payment method</dt>
                <dd>
                  {selectedPaymentMethod?.method_name || "—"}
                </dd>
              </div>

              <div>
                <dt>Estimated total</dt>
                <dd>{formatMoney(estimatedTotal)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="error-message">
            <AlertCircle size={18} aria-hidden="true" />
            Choose a trip to preview the fare.
          </p>
        )}
      </aside>
    </section>
  );
}

export default BookingPage;
