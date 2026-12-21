import React from 'react'

function FormControl ({
  as = 'input',
  type = 'text',
  size = 'md',
  options = [],
  placeholder,
  className = '',
  error = false,
  ...props
}) {
  const isSelect = as === 'select'

  const controlClass = [
    isSelect ? 'select' : 'input',
    ['sm', 'md', 'lg'].includes(size) ? size : 'md',
    className
  ]
    .filter(Boolean)
    .join(' ')

  const commonProps = {
    ...props,
    className: controlClass,
    'aria-invalid': Boolean(error)
  }

  if (isSelect) {
    return (
      <select {...commonProps}>
        {placeholder && (
          <option value='' disabled>
            {placeholder}
          </option>
        )}

        {options.map(({ value, label, disabled }) => (
          <option
            key={value}
            value={value}
            disabled={disabled}
          >
            {label}
          </option>
        ))}
      </select>
    )
  }

  return (
    <input
      {...commonProps}
      type={type}
      placeholder={placeholder}
    />
  )
}

export default FormControl
