import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Battery,
  CarFront,
  Check,
  Mail,
  MapPin,
  Pencil,
  Phone,
  PlugZap,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { CHARGER_TYPES } from '../data/previewSeed'
import { cn, getInitials, getVehicleImage } from '../lib/format'
import type { User, Vehicle } from '../types/models'
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  Modal,
  PageTransition,
  Select,
} from '../components/ui/Primitives'

const userSchema = z.object({
  fullName: z.string().min(2, 'Enter a full name'),
  email: z.string().email('Enter a valid email address'),
  mobile: z.string().min(8, 'Enter a valid mobile number'),
  city: z.string().min(2, 'Enter a city'),
})
type UserFormValues = z.infer<typeof userSchema>

const vehicleSchema = z.object({
  vehicleModel: z.string().min(2, 'Enter vehicle model'),
  registrationNumber: z.string().min(4, 'Enter registration number'),
  batteryCapacityKwh: z.string().refine((val) => {
    const n = Number(val)
    return Number.isFinite(n) && n > 0 && n <= 250
  }, 'Enter capacity between 1 and 250 kWh'),
  connectorType: z.string().min(2, 'Choose a connector type'),
})
type VehicleFormValues = z.infer<typeof vehicleSchema>

export function GarageProfilePage() {
  const { activeUserId, setActiveUserId } = useApp()
  const { users, vehicles, stations, activeUser } = useAmpwayData()
  const { createUser, updateUser, createVehicle, updateVehicle, deleteVehicle } = useAmpwayMutations()

  const [userModal, setUserModal] = useState<{ mode: 'create' | 'edit'; target?: User } | null>(null)
  const [vehicleModal, setVehicleModal] = useState<{ mode: 'create' | 'edit'; target?: Vehicle } | null>(
    null,
  )
  const [deleteVehicleId, setDeleteVehicleId] = useState<number | null>(null)

  const driverVehicles = useMemo(
    () => (activeUser ? vehicles.filter((v) => v.userId === activeUser.id) : vehicles),
    [vehicles, activeUser],
  )

  const compatibleStationCount = (connectorType: string) =>
    stations.filter(
      (s) =>
        (s.chargerType ?? '').toLowerCase() === (connectorType ?? '').toLowerCase() &&
        (s.status ?? '').toUpperCase() === 'AVAILABLE',
    ).length

  const userForm = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { fullName: '', email: '', mobile: '', city: '' },
  })

  const vehicleForm = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicleModel: '',
      registrationNumber: '',
      batteryCapacityKwh: '60',
      connectorType: 'CCS2',
    },
  })

  const openCreateUser = () => {
    userForm.reset({ fullName: '', email: '', mobile: '', city: '' })
    setUserModal({ mode: 'create' })
  }

  const openEditUser = (u: User) => {
    userForm.reset({
      fullName: u.fullName,
      email: u.email,
      mobile: u.mobile,
      city: u.city,
    })
    setUserModal({ mode: 'edit', target: u })
  }

  const onSubmitUser = async (values: UserFormValues) => {
    if (userModal?.mode === 'edit' && userModal.target) {
      await updateUser.mutateAsync({ ...userModal.target, ...values })
    } else {
      const created = await createUser.mutateAsync(values)
      setActiveUserId(created.id)
    }
    setUserModal(null)
  }

  const openCreateVehicle = () => {
    vehicleForm.reset({
      vehicleModel: '',
      registrationNumber: '',
      batteryCapacityKwh: '60',
      connectorType: 'CCS2',
    })
    setVehicleModal({ mode: 'create' })
  }

  const openEditVehicle = (v: Vehicle) => {
    vehicleForm.reset({
      vehicleModel: v.vehicleModel,
      registrationNumber: v.registrationNumber,
      batteryCapacityKwh: String(v.batteryCapacityKwh),
      connectorType: v.connectorType,
    })
    setVehicleModal({ mode: 'edit', target: v })
  }

  const onSubmitVehicle = async (values: VehicleFormValues) => {
    if (!activeUser) return
    const payload = {
      userId: vehicleModal?.target?.userId ?? activeUser.id,
      vehicleModel: values.vehicleModel.trim(),
      registrationNumber: values.registrationNumber.trim().toUpperCase(),
      batteryCapacityKwh: Number(values.batteryCapacityKwh),
      connectorType: values.connectorType,
    }
    if (vehicleModal?.mode === 'edit' && vehicleModal.target) {
      await updateVehicle.mutateAsync({ id: vehicleModal.target.id, ...payload })
    } else {
      await createVehicle.mutateAsync(payload)
    }
    setVehicleModal(null)
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Driver & Vehicles
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            My Garage & Profile
          </h1>
          <p className="text-sm text-[#5C6460] mt-1">
            Switch or register drivers backed directly by <code className="font-mono-num">user-service</code> (no separate auth layer).
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" onClick={openCreateUser}>
            <UserPlus className="w-4 h-4" />
            Register driver
          </Button>
          <Button onClick={openCreateVehicle} disabled={!activeUser}>
            <Plus className="w-4 h-4" />
            Add vehicle
          </Button>
        </div>
      </div>

      {/* Active Driver Profile Card + Switcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E4E6E1] rounded-3xl p-6 sm:p-7">
          {activeUser ? (
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#101513] text-white text-lg font-bold flex items-center justify-center shrink-0">
                  {getInitials(activeUser.fullName)}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-[#111413]">{activeUser.fullName}</h2>
                    <span className="text-[11px] font-mono-num px-2 py-0.5 rounded-full bg-[#E9F4EE] text-[#0A7A4B] font-semibold">
                      #{activeUser.id}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-[#5C6460]">
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#808884]" />
                      {activeUser.email}
                    </p>
                    <p className="flex items-center gap-2 font-mono-num text-xs">
                      <Phone className="w-3.5 h-3.5 text-[#808884]" />
                      {activeUser.mobile}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#808884]" />
                      {activeUser.city}
                    </p>
                  </div>
                </div>
              </div>

              <Button variant="secondary" size="sm" onClick={() => openEditUser(activeUser)}>
                <Pencil className="w-3.5 h-3.5" />
                Edit profile
              </Button>
            </div>
          ) : (
            <p className="text-sm text-[#5C6460]">Register a driver profile to manage vehicles and bookings.</p>
          )}
        </div>

        {/* Driver Switcher */}
        <div className="lg:col-span-5 bg-white border border-[#E4E6E1] rounded-3xl p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#808884] mb-3">
            Switch Active Driver ({users.length})
          </p>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {users.map((u) => {
              const selected = u.id === (activeUser?.id ?? activeUserId)
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setActiveUserId(u.id)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer',
                    selected
                      ? 'bg-[#E9F4EE] border-[#0A7A4B]/30 text-[#0A7A4B]'
                      : 'bg-[#FAFAF8] border-[#E4E6E1] text-[#111413] hover:border-[#CDD1C9]',
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{u.fullName}</p>
                    <p className="text-xs text-[#5C6460] truncate">{u.city}</p>
                  </div>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* EV Garage Grid */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#111413]">
              {activeUser?.fullName ? `${activeUser.fullName.split(' ')[0]}'s Electric Vehicles` : 'Vehicles'}
            </h2>
            <p className="text-xs text-[#5C6460] mt-0.5">
              {driverVehicles.length} vehicle{driverVehicles.length === 1 ? '' : 's'} registered in{' '}
              <code className="font-mono-num">vehicle-service</code>
            </p>
          </div>
        </div>

        {driverVehicles.length === 0 ? (
          <EmptyState
            icon={<CarFront className="w-5 h-5" />}
            title="No EVs in this garage yet"
            description="Add your electric vehicle to check connector compatibility and book charging slots."
            action={
              <Button onClick={openCreateVehicle} disabled={!activeUser}>
                <Plus className="w-4 h-4" />
                Add first vehicle
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {driverVehicles.map((vehicle) => {
              const compatible = compatibleStationCount(vehicle.connectorType)
              return (
                <article
                  key={vehicle.id}
                  className="bg-white rounded-2xl border border-[#E4E6E1] overflow-hidden flex flex-col hover:border-[#CDD1C9] transition-colors"
                >
                  <div className="aspect-[16/10] bg-[#ECEFEA] overflow-hidden relative">
                    <img
                      src={getVehicleImage(vehicle)}
                      alt={vehicle.vehicleModel}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 font-mono-num text-[11px] font-semibold tracking-wider bg-[#101513]/80 text-white px-2.5 py-1 rounded-md backdrop-blur-sm border border-white/15">
                      {vehicle.registrationNumber}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[#111413]">{vehicle.vehicleModel}</h3>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#F0F2EE] text-[#111413] px-2.5 py-1 rounded-full">
                          <Battery className="w-3.5 h-3.5 text-[#0A7A4B]" />
                          <span className="font-mono-num">{vehicle.batteryCapacityKwh} kWh</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#E9F4EE] text-[#0A7A4B] px-2.5 py-1 rounded-full">
                          <PlugZap className="w-3.5 h-3.5" />
                          {vehicle.connectorType}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6460] mt-3">
                        Compatible with <span className="font-mono-num font-semibold text-[#111413]">{compatible}</span>{' '}
                        available hub{compatible === 1 ? '' : 's'} right now.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F0F2EE] flex items-center justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEditVehicle(vehicle)}>
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <button
                        type="button"
                        aria-label={`Delete ${vehicle.vehicleModel}`}
                        onClick={() => setDeleteVehicleId(vehicle.id)}
                        className="p-2 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Register / Edit User Modal */}
      <Modal
        open={Boolean(userModal)}
        onClose={() => setUserModal(null)}
        title={userModal?.mode === 'edit' ? 'Edit driver profile' : 'Register new driver'}
        subtitle="Persists directly to user-service (/users)"
      >
        <form onSubmit={userForm.handleSubmit(onSubmitUser)} className="space-y-4">
          <Field label="Full name" error={userForm.formState.errors.fullName?.message}>
            <Input {...userForm.register('fullName')} placeholder="e.g. Priya Sharma" />
          </Field>
          <Field label="Email address" error={userForm.formState.errors.email?.message}>
            <Input {...userForm.register('email')} type="email" placeholder="priya@example.in" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Mobile number" error={userForm.formState.errors.mobile?.message}>
              <Input {...userForm.register('mobile')} placeholder="9820012345" />
            </Field>
            <Field label="City" error={userForm.formState.errors.city?.message}>
              <Input {...userForm.register('city')} placeholder="Bengaluru" />
            </Field>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={() => setUserModal(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createUser.isPending || updateUser.isPending}>
              {userModal?.mode === 'edit' ? 'Save changes' : 'Register driver'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Vehicle Modal */}
      <Modal
        open={Boolean(vehicleModal)}
        onClose={() => setVehicleModal(null)}
        title={vehicleModal?.mode === 'edit' ? 'Edit electric vehicle' : 'Add vehicle to garage'}
        subtitle={`Linked to ${activeUser?.fullName ?? 'active driver'} via vehicle-service OpenFeign validation`}
      >
        <form onSubmit={vehicleForm.handleSubmit(onSubmitVehicle)} className="space-y-4">
          <Field label="Vehicle model" error={vehicleForm.formState.errors.vehicleModel?.message}>
            <Input {...vehicleForm.register('vehicleModel')} placeholder="e.g. Hyundai Ioniq 5" />
          </Field>
          <Field
            label="Registration number"
            error={vehicleForm.formState.errors.registrationNumber?.message}
          >
            <Input
              {...vehicleForm.register('registrationNumber')}
              placeholder="KA 01 EV 4021"
              className="uppercase font-mono-num"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Battery capacity (kWh)"
              error={vehicleForm.formState.errors.batteryCapacityKwh?.message}
            >
              <Input
                {...vehicleForm.register('batteryCapacityKwh')}
                type="number"
                step="0.1"
                placeholder="72.6"
              />
            </Field>
            <Field label="Connector type" error={vehicleForm.formState.errors.connectorType?.message}>
              <Select {...vehicleForm.register('connectorType')}>
                {CHARGER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={() => setVehicleModal(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createVehicle.isPending || updateVehicle.isPending}>
              {vehicleModal?.mode === 'edit' ? 'Save vehicle' : 'Add vehicle'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteVehicleId !== null}
        onClose={() => setDeleteVehicleId(null)}
        onConfirm={async () => {
          if (deleteVehicleId !== null) await deleteVehicle.mutateAsync(deleteVehicleId)
          setDeleteVehicleId(null)
        }}
        title="Remove vehicle?"
        description="This permanently removes the vehicle from vehicle-service."
        loading={deleteVehicle.isPending}
      />
    </PageTransition>
  )
}
