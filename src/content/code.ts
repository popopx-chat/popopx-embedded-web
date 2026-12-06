import type { CodeLang, ExampleId, GuideId } from "./types";

export interface CodeFile {
  name: string;
  lang: CodeLang;
  code: string;
}

export const exampleFiles: Record<ExampleId, CodeFile[]> = {
  esp32: [
    {
      name: "idf_component.yml",
      lang: "yaml",
      code: `## POPOPX Embedded — ESP-IDF component manifest
## PECS-Full profile · Wi-Fi + BLE · eFuse-backed key store
dependencies:
  idf: ">=5.3"
  popopx/embedded:
    version: "^1.0.0"
    # override_path: components/popopx   # optional local checkout
`,
    },
    {
      name: "main/app_main.c",
      lang: "c",
      code: `#include "popopx.h"
#include "popopx_port_espidf.h"
#include "esp_log.h"

#define TEMP_TOPIC "home/floor1/thermostat/temp"

static popopx_t *g_ctx;
static uint8_t s_rx[2 * POPOPX_MAX_PACKET_SIZE];
static uint8_t s_tx[2 * POPOPX_MAX_PACKET_SIZE];
static uint8_t s_queue[POPOPX_QUEUE_DEPTH * POPOPX_MAX_PACKET_SIZE];

/* The core checks scope, expiry and CRL epoch before this callback runs. */
static void on_setpoint(popopx_t *ctx, const popopx_msg_t *msg, void *user)
{
    int32_t millicelsius;
    if (popopx_msg_read_i32(msg, &millicelsius) == POPX_OK)
        thermostat_set_target(millicelsius);
}

void app_main(void)
{
    const popopx_config_t cfg = {
        .max_packet_size = POPOPX_MAX_PACKET_SIZE,
        .queue_depth     = POPOPX_QUEUE_DEPTH,
        .rx_buffer       = s_rx,    .rx_len    = sizeof s_rx,
        .tx_buffer       = s_tx,    .tx_len    = sizeof s_tx,
        .queue_buffer    = s_queue, .queue_len = sizeof s_queue,
        .flags = POPOPX_F_CRL | POPOPX_F_PERSIST_QUEUE,
    };
    const popopx_port_t port = popopx_port_espidf();  /* RNG · clock · Wi-Fi · NVS */

    ESP_ERROR_CHECK(popopx_init(&cfg, &port, &g_ctx) == POPX_OK ? ESP_OK : ESP_FAIL);

    popopx_grant_t grant;
    if (popopx_grant_load(&grant) != POPX_OK) {
        popopx_provision_start(g_ctx);       /* shows the pairing QR */
        return;
    }
    popopx_authorize(g_ctx, &grant);         /* Ed25519 verify, fully offline */
    popopx_subscribe(g_ctx, "home/floor1/thermostat/setpoint", on_setpoint, NULL);

    if (popopx_connect(g_ctx, "popx://edge.lan:7443", 4000) != POPX_OK)
        ESP_LOGW("thermo", "edge offline; frames queue locally");

    for (;;) {
        int32_t reading = read_temp_millicelsius();
        popopx_publish(g_ctx, TEMP_TOPIC, &reading, sizeof reading,
                       POPOPX_FLAG_STORE_FORWARD);
        popopx_poll(g_ctx, 1000);            /* retries · D2D · queue drain */
    }
}
`,
    },
  ],
  stm32: [
    {
      name: "Core/Inc/popopx_config.h",
      lang: "c",
      code: `#pragma once
/* STM32H563 · TrustZone-secure build · PECS-Full */

#define POPOPX_MAX_PACKET_SIZE      384
#define POPOPX_QUEUE_DEPTH          32
#define POPOPX_REPLAY_WINDOW        1024

#define POPOPX_ENABLE_D2D           1
#define POPOPX_ENABLE_CRL           1
#define POPOPX_ENABLE_PERSIST_QUEUE 1
#define POPOPX_ENABLE_METRICS       0

#define POPOPX_LINK_CAN             1
#define POPOPX_LOG_LEVEL            2
`,
    },
    {
      name: "Core/Src/app_popopx.c",
      lang: "c",
      code: `#include "popopx.h"
#include "popopx_port_stm32h5.h"
#include "motor.h"
#include "audit.h"

static popopx_t *g_ctx;

typedef struct { uint8_t op; uint16_t duty_permille; uint8_t nonce[16]; }
    motor_cmd_t;

static void on_command(popopx_t *ctx, const popopx_msg_t *msg, void *user)
{
    motor_cmd_t cmd;
    if (popopx_msg_read(msg, &cmd, sizeof cmd) != sizeof cmd)
        return;
    if (!popopx_scope_allows(msg, "actuate:motor1"))
        return;                              /* belt-and-braces; core enforces too */

    switch (cmd.op) {
    case 0x01:                               /* SET_DUTY */
        if (cmd.duty_permille > 1000) break;
        motor_set_duty(cmd.duty_permille);
        audit_append(cmd.nonce, cmd.duty_permille, popopx_crl_epoch(ctx));
        popopx_publish(ctx, "plant/motor1/ack", cmd.nonce, sizeof cmd.nonce, 0);
        break;
    case 0x02:                               /* STOP — never gated by queue state */
        motor_stop();
        break;
    default:
        break;
    }
}

int app_popopx_start(void)
{
    const popopx_config_t cfg = {
        .max_packet_size = POPOPX_MAX_PACKET_SIZE,
        .queue_depth     = POPOPX_QUEUE_DEPTH,
        .rx_buffer       = g_popopx_rx,    .rx_len    = sizeof g_popopx_rx,
        .tx_buffer       = g_popopx_tx,    .tx_len    = sizeof g_popopx_tx,
        .queue_buffer    = g_popopx_queue, .queue_len = sizeof g_popopx_queue,
        .flags = POPOPX_F_CRL | POPOPX_F_PERSIST_QUEUE | POPOPX_F_SECURE_STORE,
    };
    const popopx_port_t port = popopx_port_stm32h5(POPOPX_RNG_HW, POPOPX_NVM_OBK);

    if (popopx_init(&cfg, &port, &g_ctx) != POPX_OK)
        return -1;

    popopx_grant_t grant;
    if (popopx_grant_load(&grant) != POPX_OK)
        return -2;                           /* run the provisioning flow first */
    if (popopx_authorize(g_ctx, &grant) != POPX_OK)
        return -3;                           /* signature, scope or CRL rejected */

    popopx_subscribe(g_ctx, "plant/motor1/cmd", on_command, NULL);
    return popopx_connect(g_ctx, "popx://can/0", 2000) == POPX_OK ? 0 : -4;
}
`,
    },
  ],
  d2d: [
    {
      name: "sensor_temp.c",
      lang: "c",
      code: `/* ESP32-S3 · temperature sensor · talks straight to the fan node over BLE. */
#include "popopx.h"
#include "popopx_port_espidf.h"

static popopx_t *g_ctx;

void sensor_start(void)
{
    const popopx_config_t cfg = POPOPX_CONFIG_DEFAULT_LITE();
    popopx_init(&cfg, popopx_port_auto(), &g_ctx);

    popopx_grant_t grant;
    popopx_grant_load(&grant);
    popopx_authorize(g_ctx, &grant);         /* scopes include d2d:direct */

    /* The grant carries both static keys, so no edge or broker is involved. */
    if (popopx_connect(g_ctx, "popx://ble/POPX-4C1A-9D02-77BE", 8000) != POPX_OK)
        return;                              /* fall back to the edge path */

    int32_t millicelsius = read_temp_millicelsius();
    popopx_publish(g_ctx, "d2d/floor1/fan1/setpoint", &millicelsius,
                   sizeof millicelsius, POPOPX_FLAG_D2D);
}
`,
    },
    {
      name: "fan_controller.c",
      lang: "c",
      code: `/* STM32H5 · fan controller · listens for sibling sessions on BLE + CAN. */
#include "popopx.h"
#include "popopx_port_stm32h5.h"

static popopx_t *g_ctx;

static void on_setpoint(popopx_t *ctx, const popopx_msg_t *msg, void *user)
{
    int32_t millicelsius;
    if (popopx_msg_read_i32(msg, &millicelsius) != POPX_OK)
        return;
    fan_set_target(millicelsius);            /* grant + CRL already verified */
}

static void on_peer(popopx_t *ctx, const popopx_peer_t *peer, bool up)
{
    log_peer(peer->device_id, up ? "session-up" : "session-down");
}

int fan_start(void)
{
    const popopx_config_t cfg = POPOPX_CONFIG_DEFAULT_LITE();
    cfg.flags |= POPOPX_F_D2D_LISTEN;
    popopx_init(&cfg, popopx_port_stm32h5(POPOPX_RNG_HW, POPOPX_NVM_OBK), &g_ctx);

    popopx_grant_t grant;
    popopx_grant_load(&grant);
    popopx_authorize(g_ctx, &grant);         /* both sibling keys are in scope */

    popopx_subscribe(g_ctx, "d2d/floor1/fan1/setpoint", on_setpoint, NULL);
    popopx_listen(g_ctx, "popx://ble", on_peer, NULL);

    for (;;)
        popopx_poll(g_ctx, 1000);            /* sessions survive edge outages */
}
`,
    },
  ],
  gateway: [
    {
      name: "src/main.c",
      lang: "c",
      code: `/* Raspberry Pi 5 · ARM64 Embedded Linux · plant-edge gateway */
#include "popopx.h"
#include "popopx_port_linux.h"
#include <signal.h>

static popopx_t *g_ctx;
static volatile sig_atomic_t g_stop;

static void on_uplink(popopx_t *ctx, const popopx_msg_t *msg, void *user)
{
    /* Same payload, same identity — relayed, never decrypted by any cloud. */
    popopx_publish(ctx, "fleet/plant1/uplink", msg->data, msg->len,
                   POPOPX_FLAG_STORE_FORWARD);
}

static void on_crl(popopx_t *ctx, const popopx_crl_t *crl, void *user)
{
    log_info("CRL epoch %u · %zu entries", crl->epoch, crl->count);
}

int main(void)
{
    const popopx_config_t cfg = {
        .max_packet_size = 1024,
        .queue_depth     = 64,
        .rx_buffer       = NULL,             /* Linux adapter may allocate */
        .tx_buffer       = NULL,
        .queue_buffer    = NULL,
        .flags = POPOPX_F_ALLOW_MALLOC | POPOPX_F_CRL |
                 POPOPX_F_PERSIST_QUEUE | POPOPX_F_METRICS,
    };
    const popopx_port_t port = popopx_port_linux(/*data_dir=*/"/var/lib/popopx");

    if (popopx_init(&cfg, &port, &g_ctx) != POPX_OK)
        return 1;

    popopx_grant_t grant;
    if (popopx_grant_load(&grant) != POPX_OK) {
        fprintf(stderr, "run: popopx-provision --qr\\n");
        return 2;
    }
    popopx_authorize(g_ctx, &grant);

    popopx_on_crl(g_ctx, on_crl, NULL);
    popopx_subscribe(g_ctx, "plant/+/telemetry", on_uplink, NULL);
    popopx_listen(g_ctx, "popx://eth0", NULL, NULL);

    while (!g_stop)
        popopx_poll(g_ctx, 200);             /* drains the durable queue */

    popopx_deinit(g_ctx);
    return 0;
}
`,
    },
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: `cmake_minimum_required(VERSION 3.22)
project(plant_gateway C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
add_compile_options(-Os -ffunction-sections -fdata-sections)

add_subdirectory(third_party/popopx)

add_executable(plant_gateway src/main.c)
target_link_libraries(plant_gateway PRIVATE popopx::embedded)

install(TARGETS plant_gateway RUNTIME DESTINATION bin)
`,
    },
  ],
};

export const quickstartSteps: { id: string; code: string; lang: CodeLang; file: string }[] = [
  {
    id: "init",
    lang: "c",
    file: "main.c",
    code: `#include "popopx.h"

static uint8_t rx[2 * 512], tx[2 * 512], queue[POPOPX_QUEUE_DEPTH * 512];
static popopx_t *ctx;

const popopx_config_t cfg = {
    .max_packet_size = 512,
    .queue_depth     = POPOPX_QUEUE_DEPTH,
    .rx_buffer       = rx,    .rx_len    = sizeof rx,
    .tx_buffer       = tx,    .tx_len    = sizeof tx,
    .queue_buffer    = queue, .queue_len = sizeof queue,
    .flags = POPOPX_F_CRL | POPOPX_F_PERSIST_QUEUE,
};

popopx_status_t rc = popopx_init(&cfg, popopx_port_auto(), &ctx);
/* No malloc, no global state, no threads started. */
`,
  },
  {
    id: "connect",
    lang: "c",
    file: "main.c",
    code: `popopx_grant_t grant;
POPOPX_CHECK(popopx_grant_load(&grant));      /* provisioned on this device */
POPOPX_CHECK(popopx_authorize(ctx, &grant));  /* Ed25519 verify, offline */

popopx_status_t rc = popopx_connect(ctx, "popx://edge.lan:7443", 4000);
/* Noise_XX_25519 · 3 flights · session keys never leave the device. */
`,
  },
  {
    id: "publish",
    lang: "c",
    file: "main.c",
    code: `int32_t level = read_tank_level();

popopx_status_t rc = popopx_publish(ctx, "plant/tank/level", &level,
                                    sizeof level, POPOPX_FLAG_STORE_FORWARD);
/* Frame is sealed with ChaCha20-Poly1305 and queued if the link is down. */
`,
  },
  {
    id: "subscribe",
    lang: "c",
    file: "main.c",
    code: `static void on_setpoint(popopx_t *ctx, const popopx_msg_t *msg, void *user)
{
    /* Scope, expiry and CRL epoch were checked before this callback. */
    apply_setpoint(msg);
}

POPOPX_CHECK(popopx_subscribe(ctx, "plant/tank/setpoint", on_setpoint, NULL));

for (;;)
    popopx_poll(ctx, 1000);   /* drives retries, D2D sessions and queue drain */
`,
  },
];

export const guideFiles: Record<GuideId, CodeFile[]> = {
  espidf: [
    {
      name: "idf_component.yml",
      lang: "yaml",
      code: `dependencies:
  idf: ">=5.3"
  popopx/embedded: "^1.0.0"
`,
    },
    {
      name: "main/CMakeLists.txt",
      lang: "cmake",
      code: `idf_component_register(
    SRCS "app_main.c"
    INCLUDE_DIRS "."
    REQUIRES popopx__embedded
)
`,
    },
    {
      name: "terminal",
      lang: "bash",
      code: `idf.py set-target esp32s3
idf.py build flash monitor
`,
    },
  ],
  stm32cube: [
    {
      name: "Core/Inc/popopx_port.h",
      lang: "c",
      code: `#pragma once
#include "popopx.h"
#include "stm32h5xx_hal.h"

/* CubeMX: enable RNG, ICACHE and one of UART4 / FDCAN1.
   Provision the OBKey slot with the device seed before first boot. */
static inline popopx_port_t popopx_port_board(void)
{
    return popopx_port_stm32h5(POPOPX_RNG_HW, POPOPX_NVM_OBK);
}
`,
    },
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: `add_subdirectory(third_party/popopx)

target_sources(\${PROJECT_NAME} PRIVATE
    Core/Src/app_popopx.c
    third_party/popopx/ports/stm32cube/popopx_port_stm32h5.c)

target_include_directories(\${PROJECT_NAME} PRIVATE Core/Inc)
target_link_libraries(\${PROJECT_NAME} PRIVATE popopx::embedded)
`,
    },
  ],
  cmake: [
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: `cmake_minimum_required(VERSION 3.22)
project(firmware C)

add_subdirectory(third_party/popopx)

add_executable(firmware src/main.c)
target_link_libraries(firmware PRIVATE popopx::embedded)
target_compile_options(firmware PRIVATE -Os -Wall -Wextra)
`,
    },
    {
      name: "popopx_config.h",
      lang: "c",
      code: `#pragma once
#define POPOPX_MAX_PACKET_SIZE      512
#define POPOPX_QUEUE_DEPTH          24
#define POPOPX_ENABLE_D2D           0
#define POPOPX_ENABLE_CRL           1
#define POPOPX_ENABLE_PERSIST_QUEUE 1
`,
    },
    {
      name: "terminal",
      lang: "bash",
      code: `git submodule add https://github.com/popopx-chat/popopx-embedded-sdk \\
  third_party/popopx
cmake -B build -DCMAKE_TOOLCHAIN_FILE=arm-none-eabi.cmake
cmake --build build
`,
    },
  ],
};

export type LinkProfile = "wifi" | "ble" | "uart" | "can";

export interface ConfigState {
  packetSize: number;
  queueDepth: number;
  d2d: boolean;
  crl: boolean;
  persist: boolean;
  metrics: boolean;
  link: LinkProfile;
}

export const defaultConfig: ConfigState = {
  packetSize: 512,
  queueDepth: 24,
  d2d: false,
  crl: true,
  persist: true,
  metrics: false,
  link: "wifi",
};

export const linkCost: Record<LinkProfile, { flash: number; ram: number }> = {
  wifi: { flash: 9.6, ram: 1.2 },
  ble: { flash: 6.1, ram: 0.9 },
  uart: { flash: 1.4, ram: 0.2 },
  can: { flash: 2.6, ram: 0.3 },
};

export const liteEnvelope = { flash: 96, ram: 24 };
export const fullEnvelope = { flash: 256, ram: 96 };

export function estimateBudget(cfg: ConfigState): {
  flash: number;
  ram: number;
} {
  const baseFlash = 32.6;
  const baseRam = 7.8;
  const link = linkCost[cfg.link];
  const flash =
    baseFlash +
    link.flash +
    (cfg.d2d ? 14.2 : 0) +
    (cfg.crl ? 7.4 : 0) +
    (cfg.persist ? 9.8 : 0) +
    (cfg.metrics ? 3.2 : 0) +
    cfg.queueDepth * 0.02;
  const ram =
    baseRam +
    link.ram +
    (cfg.d2d ? 5.1 : 0) +
    (cfg.crl ? 2.4 : 0) +
    (cfg.persist ? 4.6 : 0) +
    (cfg.metrics ? 0.8 : 0) +
    (cfg.packetSize * 2) / 1024 +
    cfg.queueDepth * 0.096;
  return {
    flash: Math.round(flash * 10) / 10,
    ram: Math.round(ram * 10) / 10,
  };
}

export function buildConfigHeader(cfg: ConfigState): string {
  const linkDefine: Record<LinkProfile, string> = {
    wifi: "POPOPX_LINK_WIFI",
    ble: "POPOPX_LINK_BLE",
    uart: "POPOPX_LINK_UART",
    can: "POPOPX_LINK_CAN",
  };
  const lines = [
    "/* generated by embedded.popopx.chat · PECS v1.0 */",
    "#ifndef POPOPX_CONFIG_H",
    "#define POPOPX_CONFIG_H",
    "",
    `#define POPOPX_MAX_PACKET_SIZE      ${cfg.packetSize}`,
    `#define POPOPX_QUEUE_DEPTH          ${cfg.queueDepth}`,
    `#define POPOPX_ENABLE_D2D           ${cfg.d2d ? "1" : "0"}`,
    `#define POPOPX_ENABLE_CRL           ${cfg.crl ? "1" : "0"}`,
    `#define POPOPX_ENABLE_PERSIST_QUEUE ${cfg.persist ? "1" : "0"}`,
    `#define POPOPX_ENABLE_METRICS       ${cfg.metrics ? "1" : "0"}`,
    `#define ${linkDefine[cfg.link]} 1`,
    "",
    "#define POPOPX_REPLAY_WINDOW        1024",
    "",
    "#endif /* POPOPX_CONFIG_H */",
  ];
  return lines.join("\n");
}
