'use client';

import { useEffect } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateOrderInput, createOrderSchema, orderSchema } from '@/lib/validations/schemas';
import { Order } from '@/types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card from '@/components/ui/Card';

interface OrderFormProps {
  initialOrder?: Order;
  mode?: 'create' | 'edit';
  onSubmit: (data: CreateOrderInput) => Promise<void>;
  isLoading?: boolean;
}

export function OrderForm({ initialOrder, mode, onSubmit, isLoading }: OrderFormProps) {
  const formMode = mode ?? (initialOrder ? 'edit' : 'create');
  const isEditing = formMode === 'edit';
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateOrderInput>({
    resolver: zodResolver(isEditing ? orderSchema : createOrderSchema),
    defaultValues: initialOrder
      ? {
          client_name: initialOrder.client_name,
          client_phone: initialOrder.client_phone,
          client_email: initialOrder.client_email,
          delivery_email_consent: initialOrder.delivery_email_consent ?? false,
          pickup_location: initialOrder.pickup_location,
          delivery_location: initialOrder.delivery_location,
          package_description: initialOrder.package_description,
          package_weight: initialOrder.package_weight ?? undefined,
          package_value: initialOrder.package_value,
          priority: (initialOrder.priority || 'normal') as 'low' | 'normal' | 'high' | 'urgent',
          special_instructions: initialOrder.special_instructions,
        }
      : undefined,
  });

  useEffect(() => {
    if (!initialOrder) return;
    reset({
      client_name: initialOrder.client_name,
      client_phone: initialOrder.client_phone,
      client_email: initialOrder.client_email,
      delivery_email_consent: initialOrder.delivery_email_consent ?? false,
      pickup_location: initialOrder.pickup_location,
      delivery_location: initialOrder.delivery_location,
      package_description: initialOrder.package_description,
      package_weight: initialOrder.package_weight ?? undefined,
      package_value: initialOrder.package_value,
      priority: (initialOrder.priority || 'normal') as 'low' | 'normal' | 'high' | 'urgent',
      special_instructions: initialOrder.special_instructions,
    });
  }, [initialOrder, reset]);

  const onFormSubmit = async (data: CreateOrderInput) => {
    try {
      setErrorMessage('');
      setSuccessMessage('');
      await onSubmit(data);
      setSuccessMessage('Order saved successfully!');
      if (!isEditing) {
        reset();
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage((error as any)?.message || 'Failed to save order');
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {successMessage && (
          <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success p-4 text-success-foreground">
            <CheckCircle2 className="h-5 w-5" />
            <p className="text-sm">{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger p-4 text-danger-foreground">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm">{errorMessage}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-foreground">Client Name</label>
            <Input
              {...register('client_name')}
              aria-invalid={!!errors.client_name}
              type="text"
              placeholder="John Doe"
            />
            {errors.client_name && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.client_name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Phone</label>
            <Input
              {...register('client_phone')}
              aria-invalid={!!errors.client_phone}
              type="tel"
              placeholder="9876543210"
            />
            {errors.client_phone && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.client_phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Email (Optional)</label>
            <Input
              {...register('client_email')}
              aria-invalid={!!errors.client_email}
              type="email"
              placeholder="john@example.com"
            />
            {errors.client_email && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.client_email.message}</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <label className="flex items-start gap-3 text-sm text-foreground">
            <input
              {...register('delivery_email_consent')}
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-input text-primary focus:ring-ring"
            />
            <span>
              Customer agrees to receive a delivery confirmation and feedback request by email.
              <span className="mt-1 block text-xs text-muted-foreground">This is optional. No email will be sent unless consent is checked and an email address is provided.</span>
            </span>
          </label>
          {errors.delivery_email_consent && (
            <p className="mt-2 text-xs text-danger-foreground">{errors.delivery_email_consent.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground">Pickup Location</label>
            <Input
              {...register('pickup_location')}
              aria-invalid={!!errors.pickup_location}
              type="text"
              placeholder="123 Main St, Mumbai"
            />
            {errors.pickup_location && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.pickup_location.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Delivery Location</label>
            <Input
              {...register('delivery_location')}
              aria-invalid={!!errors.delivery_location}
              type="text"
              placeholder="456 Oak Ave, Mumbai"
            />
            {errors.delivery_location && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.delivery_location.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground">Description</label>
            <Input
              {...register('package_description')}
              aria-invalid={!!errors.package_description}
              type="text"
              placeholder="Electronics - Laptop"
            />
            {errors.package_description && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.package_description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Package Weight (kg)</label>
            <Input
              {...register('package_weight', {
                setValueAs: (value: string) => value === '' ? undefined : Number(value),
              })}
              aria-invalid={!!errors.package_weight}
              type="number"
              min="0.01"
              step="0.01"
              required={!initialOrder}
              placeholder="e.g. 2.5"
            />
            {errors.package_weight && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.package_weight.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Package Value (₹)</label>
            <Input
              {...register('package_value', { valueAsNumber: true })}
              aria-invalid={!!errors.package_value}
              type="number"
              placeholder="50000"
            />
            {errors.package_value && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.package_value.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground">Priority</label>
            <Select {...register('priority')} aria-invalid={!!errors.priority}>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            {errors.priority && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.priority.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground">Special Instructions</label>
            <Input
              {...register('special_instructions')}
              aria-invalid={!!errors.special_instructions}
              type="text"
              placeholder="Leave at door if not home"
            />
            {errors.special_instructions && (
              <p className="mt-1 text-xs text-danger-foreground">{errors.special_instructions.message}</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} className="flex-1">
            {isLoading ? 'Saving...' : isEditing ? 'Update Order' : 'Create Order'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
