"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PushNotificationToggle } from "@/components/cabinet/PushNotificationToggle";
import { useApi } from "@/lib/ws-api";
import type { SubscriptionPlan } from "@/lib/ws-api-models";
import type { Trainer as LegacyTrainer } from "@/lib/trainersData";
import {
  cabinetUserFromProfile,
  personalPackageFromApi,
  profileFormToUpdatePayload,
  profileRecordToForm,
  subscriptionBannerFromApi,
  trainerToLegacyTrainer,
  type CabinetPersonalPackage,
  type CabinetProfileForm,
  type CabinetSubscriptionBanner,
  type CabinetUserDisplay,
} from "@/lib/cabinetUi";
import {
  User,
  Bell,
  ChevronRight,
  MessageCircle,
  Dumbbell,
  Utensils,
  BookOpen,
  Settings,
  Users,
} from "lucide-react";

const inputClass =
  "mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-white placeholder-gray-500 focus:border-[#003F93] focus:outline-none focus:ring-1 focus:ring-[#003F93]";

export default function ProfilePage() {
  const api = useApi();
  const [user, setUser] = useState<CabinetUserDisplay>({ name: "" });
  const [profile, setProfile] = useState<CabinetProfileForm>({});
  const [banner, setBanner] = useState<CabinetSubscriptionBanner>({
    planTitle: "Безлимит Plus",
    subline: "15.06.2025 следующий платёж • 2 999 ₽",
    daysLeft: 94,
  });
  const [personalPackage, setPersonalPackage] = useState<CabinetPersonalPackage | null>(null);
  const [trainer, setTrainer] = useState<LegacyTrainer | null>(null);
  const [loadError, setLoadError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("example@mail.ru");
  const [editProfile, setEditProfile] = useState<CabinetProfileForm>({});

  const load = useCallback(async () => {
    if (!api) return;
    setLoadError("");
    try {
      const [profRes, subRes, plansRes, pkgRes] = await Promise.all([
        api.userProfileGet(),
        api.userSubscriptionCurrentGet(),
        api.subscriptionPlanGetAll({}),
        api.userPersonalTrainingPackageGet(),
      ]);

      const rawProfile = profRes.Profile as unknown;
      setUser(cabinetUserFromProfile(profRes.Profile, profRes.User, rawProfile));
      setProfile(profileRecordToForm(rawProfile));

      const plans: SubscriptionPlan[] = plansRes.Plans;
      setBanner(subscriptionBannerFromApi(subRes.Subscription ?? undefined, plans));

      const pk = personalPackageFromApi(pkgRes.Package);
      setPersonalPackage(pk);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Не удалось загрузить профиль";
      setLoadError(String(msg));
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!api || !personalPackage) {
      setTrainer(null);
      return;
    }
    let alive = true;
    api
      .trainerGet({ Id: personalPackage.trainerId })
      .then((r) => {
        if (!alive) return;
        setTrainer(trainerToLegacyTrainer(r.Trainer, personalPackage!.trainerId));
      })
      .catch(() => {
        if (!alive) return;
        setTrainer(null);
      });
    return () => {
      alive = false;
    };
  }, [api, personalPackage]);

  const resetEdit = () => {
    setEditName(user.name ?? "");
    setEditPhone(user.phone ?? "");
    setEditEmail(user.email ?? "example@mail.ru");
    setEditProfile({ ...profile });
    setIsEditing(false);
  };

  const saveProfile = async () => {
    if (!api) return;
    setIsSaving(true);
    setLoadError("");
    try {
      await api.userProfileUpdate(profileFormToUpdatePayload(editProfile, editName));
      setUser({
        name: editName.trim() || user.name,
        phone: editPhone.trim() || user.phone,
        email: editEmail.trim() || user.email,
      });
      setProfile({ ...editProfile });
      setIsEditing(false);
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Ошибка сохранения";
      setLoadError(String(msg));
    } finally {
      setIsSaving(false);
    }
  };

  const daysCircle = banner.daysLeft ?? 94;

  return (
    <div className="p-4 pb-20 lg:p-8">
      {loadError ? (
        <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {loadError}
        </p>
      ) : null}

      {/* User header */}
      <div className="mb-6 flex items-center justify-between rounded-xl bg-[#003F93]/20 p-5">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full bg-white/10">
            <User className="size-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{user.name || "Участник"}</h1>
            <p className="text-sm text-gray-400">Подписка активна</p>
          </div>
        </div>
        <Link
          href="#"
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Настройки"
        >
          <Settings className="size-5" />
        </Link>
      </div>

      {/* Баланс */}
      <div className="mb-6 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-5">
        <div>
          <p className="text-sm text-gray-400">Баланс</p>
          <p className="text-2xl font-bold text-white">0 ₽</p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
        >
          Пополнить
        </button>
      </div>

      {/* Подписки */}
      <section className="mb-6">
        <Link
          href="/cabinet/dashboard/subscription"
          className="mb-2 flex items-center justify-between text-sm text-gray-400"
        >
          <span>Подписки</span>
          <ChevronRight className="size-4" />
        </Link>
        <div className="overflow-hidden rounded-xl bg-gradient-to-br from-[#003F93] to-[#055ED5] p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">{banner.planTitle}</h2>
              <p className="mt-1 text-sm text-white/80">{banner.subline}</p>
              <Link
                href="/cabinet/dashboard/subscription"
                className="mt-2 inline-block text-sm text-white/90 underline hover:text-white"
              >
                Подробнее →
              </Link>
            </div>
            <div className="flex flex-col items-center rounded-full border-2 border-white/30 px-4 py-2">
              <span className="text-2xl font-bold text-white">{daysCircle}</span>
              <span className="text-xs text-white/80">день</span>
            </div>
          </div>
        </div>
      </section>

      {/* Мой тренер — пакет персональных тренировок или выбор тренера */}
      <section className="mb-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
          <Users className="size-5" />
          Мой тренер
        </h2>
        {trainer && personalPackage ? (
          <Link
            href={`/cabinet/dashboard/trainers/${trainer.id}`}
            className="flex gap-4 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#25262e]">
              <Image
                src={`https://picsum.photos/seed/${trainer.photoSeed}/200/200`}
                alt={trainer.name}
                fill
                className="object-cover"
                sizes="80px"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">{trainer.name}</p>
              <p className="mt-1 text-sm text-gray-400">{personalPackage.packageName}</p>
              <p className="mt-2 text-lg font-bold text-white">
                {personalPackage.sessionsLeft > 0
                  ? `Осталось ${personalPackage.sessionsLeft} из ${personalPackage.totalSessions} тренировок`
                  : `Пакет использован (${personalPackage.totalSessions} тренировок)`}
              </p>
              <span className="mt-2 inline-block text-sm text-[#003F93]">Подробнее →</span>
            </div>
            <ChevronRight className="size-5 shrink-0 self-center text-gray-500" />
          </Link>
        ) : (
          <Link
            href="/cabinet/dashboard/trainers"
            className="flex gap-4 overflow-hidden rounded-xl border border-dashed border-white/20 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#003F93]/20">
              <Users className="size-8 text-[#003F93]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">Выберите тренера</p>
              <p className="mt-1 text-sm text-gray-400">
                Запишитесь на персональные тренировки и получите индивидуальный план
              </p>
              <span className="mt-3 inline-block text-sm font-medium text-[#003F93]">
                К тренерскому составу →
              </span>
            </div>
            <ChevronRight className="size-5 shrink-0 self-center text-gray-500" />
          </Link>
        )}
      </section>

      {/* Помощник */}
      <div className="mb-6 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#003F93]/20">
            <MessageCircle className="size-5 text-[#003F93]" />
          </div>
          <div>
            <p className="font-semibold text-white">Помощник Sportmax</p>
            <p className="text-sm text-gray-400">Моментальные ответы 24/7</p>
          </div>
        </div>
        <Link href="#" className="text-sm font-medium text-[#003F93] hover:underline">
          Написать →
        </Link>
      </div>

      {/* Сетка сервисов */}
      <div className="mb-8 grid grid-cols-2 gap-4">
        <Link
          href="/cabinet/dashboard/trainer-recommendations"
          className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <Users className="size-8 text-[#003F93]" />
          <span className="text-center text-sm font-medium text-white">Рекомендации тренера</span>
        </Link>
        <Link
          href="/cabinet/dashboard/body-analysis"
          className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <Dumbbell className="size-8 text-[#003F93]" />
          <span className="text-center text-sm font-medium text-white">Анализ состава тела</span>
        </Link>
        <Link
          href="/cabinet/dashboard/nutrition"
          className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <Utensils className="size-8 text-[#003F93]" />
          <span className="text-center text-sm font-medium text-white">Рекомендация по питанию</span>
        </Link>
        <Link
          href="#"
          className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <BookOpen className="size-8 text-[#003F93]" />
          <span className="text-center text-sm font-medium text-white">Инструкции к тренажёрам</span>
        </Link>
      </div>

      {/* Персональные данные */}
      <section className="mb-6 rounded-xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <User className="size-5" />
          Персональные данные
        </h2>
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveProfile();
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="block text-sm text-gray-400">
                  Имя
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="profile-phone" className="block text-sm text-gray-400">
                  Телефон
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="profile-email" className="block text-sm text-gray-400">
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="profile-birth" className="block text-sm text-gray-400">
                  Дата рождения
                </label>
                <input
                  id="profile-birth"
                  type="date"
                  value={editProfile.birthDate ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, birthDate: e.target.value || undefined })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="profile-gender" className="block text-sm text-gray-400">
                  Пол
                </label>
                <select
                  id="profile-gender"
                  value={editProfile.gender ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, gender: e.target.value || undefined })
                  }
                  className={inputClass}
                >
                  <option value="">Не указан</option>
                  <option value="male">Мужской</option>
                  <option value="female">Женский</option>
                </select>
              </div>
              <div>
                <label htmlFor="profile-family" className="block text-sm text-gray-400">
                  Семья
                </label>
                <input
                  id="profile-family"
                  type="text"
                  value={editProfile.family ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, family: e.target.value || undefined })
                  }
                  className={inputClass}
                  placeholder="Женат, 2 детей"
                />
              </div>
              <div>
                <label htmlFor="profile-car" className="block text-sm text-gray-400">
                  Автомобиль
                </label>
                <input
                  id="profile-car"
                  type="text"
                  value={editProfile.car ?? ""}
                  onChange={(e) => setEditProfile({ ...editProfile, car: e.target.value || undefined })}
                  className={inputClass}
                  placeholder="Марка, номер"
                />
              </div>
              <div>
                <label htmlFor="profile-weight" className="block text-sm text-gray-400">
                  Вес (кг)
                </label>
                <input
                  id="profile-weight"
                  type="text"
                  inputMode="decimal"
                  value={editProfile.weight ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, weight: e.target.value || undefined })
                  }
                  className={inputClass}
                  placeholder="75"
                />
              </div>
              <div>
                <label htmlFor="profile-height" className="block text-sm text-gray-400">
                  Рост (см)
                </label>
                <input
                  id="profile-height"
                  type="text"
                  inputMode="decimal"
                  value={editProfile.height ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, height: e.target.value || undefined })
                  }
                  className={inputClass}
                  placeholder="178"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profile-city" className="block text-sm text-gray-400">
                  Город
                </label>
                <input
                  id="profile-city"
                  type="text"
                  value={editProfile.city ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, city: e.target.value || undefined })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profile-address" className="block text-sm text-gray-400">
                  Адрес
                </label>
                <input
                  id="profile-address"
                  type="text"
                  value={editProfile.address ?? ""}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, address: e.target.value || undefined })
                  }
                  className={inputClass}
                  placeholder="Улица, дом, квартира"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!api || isSaving}
                className="rounded-lg bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5] disabled:opacity-50"
              >
                {isSaving ? "Сохраняем…" : "Сохранить"}
              </button>
              <button
                type="button"
                onClick={resetEdit}
                className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5"
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-gray-400">Имя</label>
                <p className="mt-1 font-medium text-white">{user.name}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Телефон</label>
                <p className="mt-1 font-medium text-white">{user.phone ?? "—"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Email</label>
                <p className="mt-1 font-medium text-white">{user.email || "—"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Дата рождения</label>
                <p className="mt-1 font-medium text-white">
                  {profile.birthDate ? new Date(profile.birthDate).toLocaleDateString("ru-RU") : "—"}
                </p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Пол</label>
                <p className="mt-1 font-medium text-white">
                  {profile.gender === "male"
                    ? "Мужской"
                    : profile.gender === "female"
                      ? "Женский"
                      : "—"}
                </p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Семья</label>
                <p className="mt-1 font-medium text-white">{profile.family || "—"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Автомобиль</label>
                <p className="mt-1 font-medium text-white">{profile.car || "—"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Вес</label>
                <p className="mt-1 font-medium text-white">{profile.weight ? `${profile.weight} кг` : "—"}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400">Рост</label>
                <p className="mt-1 font-medium text-white">{profile.height ? `${profile.height} см` : "—"}</p>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-400">Город</label>
                <p className="mt-1 font-medium text-white">{profile.city || "—"}</p>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-400">Адрес</label>
                <p className="mt-1 font-medium text-white">{profile.address || "—"}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditName(user.name ?? "");
                setEditPhone(user.phone ?? "");
                setEditEmail(user.email ?? "example@mail.ru");
                setEditProfile({ ...profile });
                setIsEditing(true);
              }}
              className="mt-4 rounded-lg bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
            >
              Редактировать
            </button>
          </>
        )}
      </section>

      {/* Push-уведомления */}
      <section className="mb-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
          <Bell className="size-5" />
          Уведомления
        </h2>
        <PushNotificationToggle userId={user.phone} />
      </section>

      {/* Настройки уведомлений */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <h3 className="mb-4 text-base font-semibold text-white">Какие уведомления получать</h3>
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-gray-300">Напоминания о записях</span>
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-gray-600 bg-white/5" />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-gray-300">Новости клуба</span>
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-gray-600 bg-white/5" />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-gray-300">Акции и скидки</span>
            <input type="checkbox" className="h-4 w-4 rounded border-gray-600 bg-white/5" />
          </label>
        </div>
      </section>
    </div>
  );
}
