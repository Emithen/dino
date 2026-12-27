const GROUND = 200;
const GRAVITY_FORCE = 0.4;
const JUMP_FORCE = -10;
const CACTUS_VELOCITY = 5;
const CACTUS_GENERATION_PERIOD = 120;

// canvas 설정 - 상태 변수
var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');

canvas.width = window.innerWidth - 100;
canvas.height = window.innerHeight - 100;

// 공룡(플레이어) 객체 선언 - 상태 변수
var dino = {
    x: 10,
    y: GROUND,
    width: 50,
    height: 50,
    velocity: 0,
    isJumping: false,

    jump() {
        if (this.isJumping) return;
        this.isJumping = true;
        this.velocity = JUMP_FORCE;
    },

    update() {
        // 점프 상태 확인
        if (!this.isJumping) return;

        // 속도 갱신
        const gravity = this.velocity <= 0 ? GRAVITY_FORCE : GRAVITY_FORCE * 2;
        this.velocity += gravity;

        // 좌표 갱신
        this.y = Math.min(GROUND, this.y + this.velocity);

        // 착지 판정
        if (this.y >= GROUND) {
            this.velocity = 0;
            this.isJumping = false;
        }
    },

    draw() {
        ctx.fillStyle = 'green';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    },
}

// 선인장 클래스 선언 - 인터페이스
class Cactus {
    constructor() {
        this.x = 500;
        this.y = GROUND;
        this.width = 50;
        this.height = 50;
    }

    update() {
        this.x -= CACTUS_VELOCITY;
    }

    draw() {
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// 상태 변수 - 데이터 모델
var animation;
var timer = 0;
var cactusArr = [];

// 게임 루프
function resolveFrame() {
    // animation 참조 갱신
    animation = requestAnimationFrame(resolveFrame);

    // timer 갱신
    timer++;

    // canvas 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ======================= 상태 갱신 ======================= //

    // dino 상태 갱신
    dino.update();

    // cactusArr 에 원소 추가
    if (timer % CACTUS_GENERATION_PERIOD === 0) {
        var cactus = new Cactus();
        cactusArr.push(cactus);
    }

    // cactusArr 의 각 cactus 상태 갱신
    cactusArr.forEach((cactus) => cactus.update());
    // cactusArr 의 cactus 탈락 처리
    cactusArr = cactusArr.filter((cactus) => cactus.x + cactus.width > 0);

    // ======================= 충돌 판정 ======================= //

    const isHit = cactusArr.some((cactus) => isColliding(dino, cactus));
    if (isHit) {
        cancelAnimationFrame(animation);
    }

    // ======================= 그리기 ======================= //

    // dino 그리기
    dino.draw();

    // cactus 그리기
    cactusArr.forEach((cactus) => cactus.draw());
}

resolveFrame();

// 충돌 감지 함수
function isColliding(dino, cactus) {
    const res =
        dino.x < cactus.x + cactus.width &&
        dino.x + dino.width > cactus.x &&
        dino.y < cactus.y + cactus.height &&
        dino.y + dino.height > cactus.y
        ;

    return res;
}

// 이벤트 리스너 추가 - 사용자 입력 감지
document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') {
        dino.jump();
    }
})
