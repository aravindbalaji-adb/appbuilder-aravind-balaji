import { useCallback, useEffect, useRef, useState } from "react";

export default function useForm({
  initialValues,
  validate,
  onSubmit,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formRef = useRef(null);
  const submittingRef = useRef(false);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const validateField = useCallback(
    (name, nextValues) => validate(nextValues)[name] || "",
    [validate]
  );

  const register = (name) => ({
    name,
    value: values[name] ?? "",

    onChange: (event) => {
      const value =
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value;

      const nextValues = {
        ...values,
        [name]: value,
      };

      setValues(nextValues);

      if (touched[name]) {
        setErrors((previous) => ({
          ...previous,
          [name]: validateField(name, nextValues),
        }));
      }

      if (name === "password" && touched.confirmPassword) {
        setErrors((previous) => ({
          ...previous,
          confirmPassword: validateField(
            "confirmPassword",
            nextValues
          ),
        }));
      }
    },

    onBlur: () => {
      setTouched((previous) => ({
        ...previous,
        [name]: true,
      }));

      setErrors((previous) => ({
        ...previous,
        [name]: validateField(name, values),
      }));
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const nextErrors = validate(values);

    setErrors(nextErrors);

    setTouched(
      Object.keys(values).reduce(
        (result, name) => ({
          ...result,
          [name]: true,
        }),
        {}
      )
    );

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidField = Object.keys(nextErrors)[0];

      const field = Array.from(
        formRef.current?.elements || []
      ).find((element) => element.name === firstInvalidField);

      field?.focus();
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await onSubmit(values);
    } finally {
      submittingRef.current = false;

      // Prevent state updates after navigation/unmount.
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return {
    values,
    errors,
    touched,
    isSubmitting,
    formRef,
    register,
    handleSubmit,
  };
}